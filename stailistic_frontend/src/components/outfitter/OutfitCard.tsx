
"use client";

import Image from "next/image";
import { Pencil, Trash2 } from "lucide-react";

import { Outfit } from "@/types/outfits";
import ImageCard from "../ImageCard";

interface OutfitterCardProps {
    outfit: Outfit;
    onEdit: (outfit: Outfit) => void;
    onDelete: (outfitID: number) => void;
}

export default function OutfitterCard({
    outfit,
    onEdit,
    onDelete,
}: OutfitterCardProps) {
    const articles = outfit.outfitArticles ?? [];

    return (
        <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
            {/* Clothing images */}
           <div className="grid grid-cols-3 gap-2 bg-gray-100 p-2 w-full max-h-[50dvh] overflow-y-auto">
                {articles.slice(0).map((item) => (
                    <div
                        key={item.id}
                    >
                        <ImageCard
                            src={item.image || "/NoImageFound.png"}
                            alt={item.name}
                        />
                    </div>
                ))}

                {Array.from({
                    length: Math.max(0, 3 - articles.length),
                }).map((_, index) => (
                    <div
                        key={`empty-${index}`}
                    >
                       <ImageCard
                            src={"/NoImageFound.png"}
                            alt={"No Item"}
                        />
                    </div>
                ))}
            </div>

            {/* Outfit information */}
            <div className="flex flex-1 flex-col p-4">
                <div className="mb-2 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-semibold text-stailistic-text">
                            {outfit.outfitName}
                        </h2>

                        <p className="text-sm text-gray-500">
                            {articles.length} clothing{" "}
                            {articles.length === 1 ? "item" : "items"}
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 gap-2">
                        <button
                            type="button"
                            onClick={() => onEdit(outfit)}
                            aria-label={`Edit ${outfit.outfitName}`}
                            title="Edit outfit"
                            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                        >
                            <Pencil size={18} />
                        </button>

                        <button
                            type="button"
                            onClick={() => onDelete(outfit.outfitID)}
                            aria-label={`Delete ${outfit.outfitName}`}
                            title="Delete outfit"
                            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>

                {outfit.outfitDescription && (
                    <p className="mb-3 line-clamp-2 text-sm text-gray-600">
                        {outfit.outfitDescription}
                    </p>
                )}

                {/* Style and event */}
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    {outfit.outfitStyle && (
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                            {outfit.outfitStyle}
                        </span>
                    )}

                    {outfit.outfitEvent && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                            {outfit.outfitEvent}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
