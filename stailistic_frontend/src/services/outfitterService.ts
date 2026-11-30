
import "server-only";

import oracledb from "oracledb";
import { getConnection } from "@/lib/oracleConnectionCreator";
import { Outfit } from "@/types/outfits";
import { ClothingItem } from "@/types/wardrobe";

export async function loadOutfits(
    userid: number,
): Promise<Outfit[]> {
    let connection: oracledb.Connection | undefined;

    try {
        connection = await getConnection();

        // Load the user's outfits.
        const outfitResult = await connection.execute(
            `
            SELECT
                OUTFITID,
                USERID,
                OUTFITNAME,
                OUTFITDESCRIPTION,
                OUTFITSTYLE,
                OUTFITEVENT,
                CREATEDAT
            FROM Outfits
            WHERE USERID = :userid
            ORDER BY CREATEDAT DESC
            `,
            { userid },
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT,
            },
        );

        const outfitRows = (outfitResult.rows ?? []) as any[];

        if (outfitRows.length === 0) {
            return [];
        }

        // Load all clothing items belonging to those outfits.
        const articleResult = await connection.execute(
            `
            SELECT
                OA.OUTFITID,
                C.ID,
                C.USERID,
                C.NAME,
                C.BRAND,
                C.COLOR,
                C.TYPE,
                C.MATERIAL,
                C.ITEM_SIZE,
                C.IMAGE,
                COALESCE(
                    (
                        SELECT JSON_ARRAYAGG(T.TAG)
                        FROM ItemTags T
                        WHERE T.ITEMID = C.ID
                    ),
                    JSON_ARRAY()
                ) AS TAGS
            FROM OutfitArticles OA
            INNER JOIN ClothingItem C
                ON C.ID = OA.ITEMID
            INNER JOIN Outfits O
                ON O.OUTFITID = OA.OUTFITID
            WHERE O.USERID = :userid
            ORDER BY OA.OUTFITID, OA.OUTFITARTICLEID
            `,
            { userid },
            {
                outFormat: oracledb.OUT_FORMAT_OBJECT,
                fetchInfo: {
                    IMAGE: { type: oracledb.BUFFER },
                },
            },
        );

        const articleRows = (articleResult.rows ?? []) as any[];

        // Group clothing items by outfit ID.
        const articlesByOutfit = new Map<number, ClothingItem[]>();

        for (const row of articleRows) {
            let imageBase64: string | undefined;

            if (row.IMAGE) {
                const buffer = Buffer.isBuffer(row.IMAGE)
                    ? row.IMAGE
                    : Buffer.from(row.IMAGE);

                imageBase64 =
                    `data:image/jpeg;base64,${buffer.toString("base64")}`;
            }

            const tags =
                typeof row.TAGS === "string"
                    ? JSON.parse(row.TAGS)
                    : row.TAGS ?? [];

            const article: ClothingItem = {
                id: row.ID,
                name: row.NAME,
                brand: row.BRAND,
                color: row.COLOR,
                type: row.TYPE,
                material: row.MATERIAL,
                size: row.ITEM_SIZE,
                image: imageBase64??"NoImageFound.png",
                tags,
            };

            const outfitID = Number(row.OUTFITID);

            if (!articlesByOutfit.has(outfitID)) {
                articlesByOutfit.set(outfitID, []);
            }

            articlesByOutfit.get(outfitID)!.push(article);
        }

        // Combine each outfit with its clothing items.
        return outfitRows.map((row) => ({
            outfitID: Number(row.OUTFITID),
            userid: Number(row.USERID),
            outfitName: row.OUTFITNAME ?? "",
            outfitDescription: row.OUTFITDESCRIPTION ?? "",
            outfitStyle: row.OUTFITSTYLE ?? "",
            outfitEvent: row.OUTFITEVENT ?? "",
            createdAt: row.CREATEDAT,
            outfitArticles:
                articlesByOutfit.get(Number(row.OUTFITID)) ?? [],
        }));
    } catch (error) {
        console.error("Outfitter Service Error:", error);
        throw error;
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}
