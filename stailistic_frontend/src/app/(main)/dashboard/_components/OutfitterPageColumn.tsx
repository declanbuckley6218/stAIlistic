"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, WandSparkles } from "lucide-react";
import { PageColumnHeader } from "./PageColumnHeader";
import { PageColumnSearchBar } from "./PageColumnSearcher";
import OutfitterCard from "@/components/outfitter/OutfitCard";
import CreateOutfitDialogue from "@/components/outfitter/CreateOutfitDialogue";
import { Outfit, SaveOutfitInput } from "@/types/outfits";
import { ClothingItem } from "@/types/wardrobe";
import { loadWardrobe } from "@/app/actions/wardrobeActions";

import {
    loadOutfitsForCurrentUser,
    createOutfit,
    updateOutfit,
    deleteOutfit,
} from "@/app/actions/outfitterActions";
import { Button } from "@/components/ui/button";

export default function OutfitterPageColumn() {
    const [outfits, setOutfits] = useState<Outfit[]>([]);
    const [wardrobeArticles, setWardrobeArticles] = useState<ClothingItem[]>([]);

    const [loading, setLoading] = useState(true);
    const [loadingWardrobe, setLoadingWardrobe] = useState(false);

    const [currentSearch, setCurrentSearch] = useState("");
    const [sortOption, setSortOption] = useState<"newest" | "oldest" | "name">(
        "newest",
    );

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingOutfit, setEditingOutfit] = useState<Outfit | null>(null);
    const [aiMode, setAiMode] = useState(false);

    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function fetchOutfits() {
            try {
                const savedOutfits = await loadOutfitsForCurrentUser();

                if (active) {
                    setOutfits(savedOutfits);
                }
            } catch (err) {
                console.error("Failed to load outfits:", err);

                if (active) {
                    setError("Unable to load your outfits.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchOutfits();

        return () => {
            active = false;
        };
    }, []);

    // Search the outfit details and its associated clothing items.
    const filteredOutfits = useMemo(() => {
        const terms = currentSearch
            .toLowerCase()
            .trim()
            .split(/\s+/)
            .filter(Boolean);

        const filtered = outfits.filter((outfit) => {
            const searchableText = [
                outfit.outfitName,
                outfit.outfitDescription,
                outfit.outfitStyle,
                outfit.outfitEvent,
                ...outfit.outfitArticles.flatMap((item) => [
                    item.name,
                    item.brand,
                    item.color,
                    item.type,
                    item.material,
                    item.size,
                    ...(item.tags ?? []),
                ]),
            ]
                .filter((value) => value !== null && value !== undefined)
                .join(" ")
                .toLowerCase();

            return terms.every((term) => searchableText.includes(term));
        });

        return [...filtered].sort((a, b) => {
            switch (sortOption) {
                case "oldest":
                    return (
                        new Date(a.createdAt).getTime() -
                        new Date(b.createdAt).getTime()
                    );

                case "name":
                    return a.outfitName.localeCompare(b.outfitName);

                case "newest":
                default:
                    return (
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    );
            }
        });
    }, [outfits, currentSearch, sortOption]);

    // Load wardrobe items when the user starts creating or editing an outfit.
    async function openOutfitDialog(outfit: Outfit | null = null, ai = false) {
        setAiMode(ai);
        setError("");
        setEditingOutfit(outfit);
        setLoadingWardrobe(true);

        try {
            const wardrobe = await loadWardrobe();

            setWardrobeArticles(wardrobe);
            setIsDialogOpen(true);
        } catch (err) {
            console.error("Failed to load wardrobe for outfit dialog:", err);
            setError("Unable to load your wardrobe. Please try again.");
        } finally {
            setLoadingWardrobe(false);
        }
    }

    function closeOutfitDialog() {
        setIsDialogOpen(false);
        setEditingOutfit(null);
    }

    // Create or update an outfit.
    async function handleSaveOutfit(input: SaveOutfitInput) {
        setError("");

        if (editingOutfit) {
            await updateOutfit({
                ...input,
                outfitID: editingOutfit.outfitID,
            });
        } else {
            await createOutfit(input);
        }

        // Fetch the updated data so the dashboard immediately reflects the change.
        const updatedOutfits = await loadOutfitsForCurrentUser();
        setOutfits(updatedOutfits);

        closeOutfitDialog();
    }

    // Delete an outfit.
    async function handleDeleteOutfit(outfitID: number) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this outfit?",
        );

        if (!confirmed) return;

        setError("");

        try {
            const deleted = await deleteOutfit(outfitID);

            if (deleted) {
                setOutfits((previous) =>
                    previous.filter((outfit) => outfit.outfitID !== outfitID),
                );
            } else {
                setError("The outfit could not be found or deleted.");
            }
        } catch (err) {
            console.error("Delete outfit error:", err);
            setError("Unable to delete this outfit. Please try again.");
        }
    }

    function openGenerateDialog() {
        openOutfitDialog(null, true);
    }
    return (
        <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-stailistictext-gray/20 bg-white shadow-sm">
            <PageColumnHeader>OUTFITTER</PageColumnHeader>

            {/* Search and actions */}
            <div className="flex shrink-0 flex-col w-full gap-3 border-b border-stailistictext-gray/15 px-3 py-4">
                <div className="flex items-center justify-between gap-2 ml-auto">
                    <div className="flex gap-3">
                      <Button size="lg" onClick={() => openGenerateDialog()}>
                        <WandSparkles />
                        <span className="hidden sm:inline">Generate Outfit</span>
                      </Button>
                      <Button size="lg" onClick={() => openOutfitDialog()}>
                        <Plus />
                        <span className="hidden sm:inline">Create Outfit</span>
                      </Button>
                    </div>
                </div>
                <div className="flex flex-row gap-4">
                  <PageColumnSearchBar
                    value={currentSearch}
                    onChange={setCurrentSearch}
                    placeholder="Search outfits..."
                />
                  <select
                        value={sortOption}
                        onChange={(e) =>
                            setSortOption(
                                e.target.value as "newest" | "oldest" | "name",
                            )
                        }
                        className="max-w-36 cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-600 outline-none focus:border-stailistic-blue"
                        aria-label="Sort outfits"
                    >
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="name">Name</option>
                    </select>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-gray-400">
                        Showing {filteredOutfits.length} of {outfits.length} outfits
                    </p>
                </div>
            </div>

            {/* Outfit list */}
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 no-scrollbar hover:scrollbar-thin">
                {error && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </p>
                )}

                {loading ? (
                    <p className="py-10 text-center text-sm text-gray-400">
                        Loading your outfits...
                    </p>
                ) : filteredOutfits.length > 0 ? (
                    filteredOutfits.map((outfit) => (
                        <OutfitterCard
                            key={outfit.outfitID}
                            outfit={outfit}
                            onEdit={(selectedOutfit) =>
                                openOutfitDialog(selectedOutfit)
                            }
                            onDelete={handleDeleteOutfit}
                        />
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                        <p className="font-semibold text-stailistic-text">
                            {outfits.length === 0
                                ? "No outfits yet"
                                : "No matching outfits"}
                        </p>

                        <p className="mt-2 text-sm text-gray-400">
                            {outfits.length === 0
                                ? "Create an outfit using items from your wardrobe."
                                : "Try a different search."}
                        </p>

                        {outfits.length === 0 && (
                            <button
                                type="button"
                                onClick={() => openOutfitDialog()}
                                disabled={loadingWardrobe}
                                className="mt-4 cursor-pointer rounded-lg bg-stailistic-blue px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                            >
                                Create your first outfit
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Shared create/edit dialog */}
            <CreateOutfitDialogue
                isOpen={isDialogOpen}
                onClose={closeOutfitDialog}
                wardrobeArticles={wardrobeArticles}
                editingOutfit={editingOutfit}
                onSave={handleSaveOutfit}
                aiMode={aiMode}
            />
        </div>
    );
}
