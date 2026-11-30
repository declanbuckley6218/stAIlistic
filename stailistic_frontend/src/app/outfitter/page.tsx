import "server-only";

import OutfitterClient from "@/app/outfitter/OutfitterClient";

import { getCurrentUserId } from "@/lib/session";
import { loadOutfits } from "@/services/outfitterService";
import { getWardrobeItems } from "@/services/WardrobeDatabaseService";

export const runtime = "nodejs";

export default async function OutfitterPage() {
    const userid = await getCurrentUserId();

    if (!userid) {
        throw new Error("You must be logged in to view your outfits.");
    }

    const userID = Number(userid);

    const [outfits, wardrobeArticles] = await Promise.all([
        loadOutfits(userID),
        getWardrobeItems(userID),
    ]);

    return (
        <OutfitterClient
            outfits={outfits}
            wardrobeArticles={wardrobeArticles}
        />
    );
}
