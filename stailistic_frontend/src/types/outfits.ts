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

export const OCCASIONS = ["Casual", "Class", "Formal", "Interview", "Party", "Gym"];

export interface OutfitSuggestion extends SaveOutfitInput {
    question: string;
}

export interface SaveOutfitInput {
    outfitID?: number;
    outfitName: string;
    outfitDescription: string;
    outfitStyle: string;
    outfitEvent: string;
    itemIDs: ClothingItemID[];
}
