
"use client";

import ImageCard from "@/components/ImageCard";
import { ClothingItem } from "@/types/wardrobe";

export default function ArticleBox({
    attributes,
    editItem,
}: {
    attributes: ClothingItem;
    editItem: (item: ClothingItem) => void;
}) {
    return (
        <button
            type="button"
            onClick={() => editItem(attributes)}
            className=" flex w-full items-center gap-3 rounded-xl mb-2 mx-2 border border-stailistictext-darkgray/15 bg-white p-3 text-left shadow-sm transition-all hover:border-stailistic-blue-muted/40 hover:shadow-md"
        >
            {/* Image */}
                <ImageCard src={attributes.image} />

            {/* Information */}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <h3 className="truncate text-sm font-semibold text-stailistic-blue-muted group-hover:text-stailistic-blue">
                    {attributes.name}
                </h3>

                {/* Brand and type */}
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-stailistictext-gray">
                    {attributes.brand && (
                        <span>
                            <span className="font-semibold">Brand:</span>{" "}
                            {attributes.brand}
                        </span>
                    )}

                    {attributes.type && (
                        <span>
                            <span className="font-semibold">Type:</span>{" "}
                            {attributes.type}
                        </span>
                    )}

                    {attributes.color && (
                        <span>
                            <span className="font-semibold">Color:</span>{" "}
                            {attributes.color}
                        </span>
                    )}
                </div>

                {/* Tags */}
                {attributes.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {attributes.tags.slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="rounded-full border border-[#d8e4f0] bg-[#eaf1f8] px-2 py-0.5 text-[10px] font-medium text-[#527da8]"
                            >
                                {tag}
                            </span>
                        ))}

                        {attributes.tags.length > 3 && (
                            <span className="px-1 py-0.5 text-[10px] text-gray-500">
                                +{attributes.tags.length - 3} more
                            </span>
                        )}
                    </div>
                )}
            </div>
        </button>
    );
}
