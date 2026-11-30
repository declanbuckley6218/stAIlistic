import type { ClothingItem } from "@/types/wardrobe";

export type ClothingItemID = ClothingItem["id"];

export interface Outfit {
    outfitID: number;
    userid: number;
    outfitName: string;
    outfitDescription: string;
    outfitStyle: string;
    outfitEvent: string;
    createdAt: Date | string;
    outfitArticles: ClothingItem[];
}

export interface SaveOutfitInput {
    outfitID?: number;
    outfitName: string;
    outfitDescription: string;
    outfitStyle: string;
    outfitEvent: string;
    itemIDs: ClothingItemID[];
}
