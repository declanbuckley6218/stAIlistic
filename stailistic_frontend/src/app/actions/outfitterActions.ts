"use server";

import "server-only";
import oracledb from "oracledb";
import { revalidatePath } from "next/cache";
import { getConnection } from "@/lib/oracleConnectionCreator";
import { getCurrentUserId } from "@/lib/session";
import { Outfit, OutfitSuggestion, SaveOutfitInput } from "@/types/outfits";
import { loadOutfits } from "@/services/outfitterService";
import { getWardrobeItems } from "@/services/WardrobeDatabaseService";
import { suggestOutfit } from "@/services/outfitAiService";

export async function loadOutfitsForCurrentUser(): Promise<Outfit[]> {
    const userid = await getAuthenticatedUserID();
    return loadOutfits(userid);
}

export async function generateOutfit(
    occasion: string,
): Promise<OutfitSuggestion> {
    const userid = await getAuthenticatedUserID();
    const wardrobe = await getWardrobeItems(userid);
    return suggestOutfit(wardrobe, occasion);
}

async function getAuthenticatedUserID(): Promise<number> {
    const userid = await getCurrentUserId();

    if (!userid) {
        throw new Error("You must be logged in to manage outfits.");
    }

    return Number(userid);
}

function validateOutfitInput(input: SaveOutfitInput) {
    if (!input.outfitName?.trim()) {
        throw new Error("Please provide an outfit name.");
    }

    const itemIDs = [...new Set(input.itemIDs.map(Number))];

    if (itemIDs.length < 3) {
        throw new Error("An outfit must contain at least 3 clothing items.");
    }

    if (
        itemIDs.some(
            (id) => !Number.isSafeInteger(id) || id <= 0,
        )
    ) {
        throw new Error("One or more clothing item IDs are invalid.");
    }

    return itemIDs;
}

async function validateWardrobeItems(
    connection: oracledb.Connection,
    itemIDs: number[],
    userid: number,
): Promise<void> {
    const placeholders = itemIDs.map((_, index) => `:id${index}`);

    const binds: Record<string, number> = { userid };

    itemIDs.forEach((id, index) => {
        binds[`id${index}`] = id;
    });

    const result = await connection.execute(
        `
        SELECT COUNT(*) AS ITEMCOUNT
        FROM ClothingItem
        WHERE USERID = :userid
          AND ID IN (${placeholders.join(", ")})
        `,
        binds,
        {
            outFormat: oracledb.OUT_FORMAT_OBJECT,
        },
    );

    const rows = result.rows as any[] | undefined;
    const count = Number(rows?.[0]?.ITEMCOUNT ?? 0);

    if (count !== itemIDs.length) {
        throw new Error(
            "One or more selected clothing items do not belong to your wardrobe.",
        );
    }
}

async function insertOutfitArticles(
    connection: oracledb.Connection,
    outfitID: number,
    itemIDs: number[],
): Promise<void> {
    await connection.executeMany(
        `
        INSERT INTO OutfitArticles (
            OUTFITID,
            ITEMID
        )
        VALUES (
            :outfitID,
            :itemID
        )
        `,
        itemIDs.map((itemID) => ({
            outfitID,
            itemID,
        })),
        {
            autoCommit: false,
        },
    );
}

export async function createOutfit(
    input: SaveOutfitInput,
): Promise<number> {
    let connection: oracledb.Connection | undefined;

    try {
        const userid = await getAuthenticatedUserID();
        const itemIDs = validateOutfitInput(input);

        connection = await getConnection();

        await validateWardrobeItems(connection, itemIDs, userid);

        const result = await connection.execute(
            `
            INSERT INTO Outfits (
                USERID,
                OUTFITNAME,
                OUTFITDESCRIPTION,
                OUTFITSTYLE,
                OUTFITEVENT
            )
            VALUES (
                :userid,
                :outfitName,
                :outfitDescription,
                :outfitStyle,
                :outfitEvent
            )
            RETURNING OUTFITID INTO :outfitID
            `,
            {
                userid,
                outfitName: input.outfitName.trim(),
                outfitDescription: input.outfitDescription.trim(),
                outfitStyle: input.outfitStyle.trim(),
                outfitEvent: input.outfitEvent.trim(),
                outfitID: {
                    dir: oracledb.BIND_OUT,
                    type: oracledb.NUMBER,
                },
            },
            {
                autoCommit: false,
            },
        );

        const outBinds = result.outBinds as {
            outfitID: number[];
        };

        const outfitID = Number(outBinds.outfitID[0]);

        await insertOutfitArticles(connection, outfitID, itemIDs);

        await connection.commit();

        revalidatePath("/outfitter");

        return outfitID;
    } catch (error) {
        console.error("Create Outfit Error:", error);

        if (connection) {
            await connection.rollback();
        }

        throw error;
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

export async function updateOutfit(
    input: SaveOutfitInput,
): Promise<boolean> {
    let connection: oracledb.Connection | undefined;

    try {
        const userid = await getAuthenticatedUserID();

        if (!input.outfitID || !Number.isSafeInteger(input.outfitID)) {
            throw new Error("Invalid outfit ID.");
        }

        const itemIDs = validateOutfitInput(input);

        connection = await getConnection();

        await validateWardrobeItems(connection, itemIDs, userid);

        // Only update an outfit owned by the current user.
        const result = await connection.execute(
            `
            UPDATE Outfits
            SET
                OUTFITNAME = :outfitName,
                OUTFITDESCRIPTION = :outfitDescription,
                OUTFITSTYLE = :outfitStyle,
                OUTFITEVENT = :outfitEvent
            WHERE OUTFITID = :outfitID
              AND USERID = :userid
            `,
            {
                outfitName: input.outfitName.trim(),
                outfitDescription: input.outfitDescription.trim(),
                outfitStyle: input.outfitStyle.trim(),
                outfitEvent: input.outfitEvent.trim(),
                outfitID: input.outfitID,
                userid,
            },
            {
                autoCommit: false,
            },
        );

        if ((result.rowsAffected ?? 0) === 0) {
            throw new Error("Outfit not found or you do not own it.");
        }

        // Replace the outfit's selected clothing items.
        await connection.execute(
            `
            DELETE FROM OutfitArticles
            WHERE OUTFITID = :outfitID
            `,
            { outfitID: input.outfitID },
            { autoCommit: false },
        );

        await insertOutfitArticles(
            connection,
            input.outfitID,
            itemIDs,
        );

        await connection.commit();

        revalidatePath("/outfitter");

        return true;
    } catch (error) {
        console.error("Update Outfit Error:", error);

        if (connection) {
            await connection.rollback();
        }

        throw error;
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

export async function deleteOutfit(
    outfitID: number,
): Promise<boolean> {
    let connection: oracledb.Connection | undefined;

    try {
        const userid = await getAuthenticatedUserID();

        if (!Number.isSafeInteger(outfitID) || outfitID <= 0) {
            throw new Error("Invalid outfit ID.");
        }

        connection = await getConnection();

        const result = await connection.execute(
            `
            DELETE FROM Outfits
            WHERE OUTFITID = :outfitID
              AND USERID = :userid
            `,
            {
                outfitID,
                userid,
            },
            {
                autoCommit: false,
            },
        );

        await connection.commit();

        revalidatePath("/outfitter");

        return (result.rowsAffected ?? 0) > 0;
    } catch (error) {
        console.error("Delete Outfit Error:", error);

        if (connection) {
            await connection.rollback();
        }

        throw error;
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}
