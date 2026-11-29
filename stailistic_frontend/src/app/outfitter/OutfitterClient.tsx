
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import OutfitterCard from "@/components/outfitter/OutfitCard";
import CreateOutfitDialogue from "@/components/outfitter/CreateOutfitDialogue";

import { Outfit, SaveOutfitInput } from "@/types/outfits";
import { ClothingItem } from "@/types/wardrobe";
import {
    createOutfit,
    updateOutfit,
    deleteOutfit,
} from "@/app/actions/outfitterActions";
import StailisticLogo from "@/components/ui/stailisticlogo";
import { Plus, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OutfitterClientProps {
    outfits: Outfit[];
    wardrobeArticles: ClothingItem[];
}

type SortOption =
    | "newest"
    | "oldest"
    | "name"
    | "style"
    | "event";

export default function OutfitterClient({
    outfits,
    wardrobeArticles,
}: OutfitterClientProps) {
    const router = useRouter();

    // Search, filter, and sorting state.
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedStyle, setSelectedStyle] = useState("all");
    const [selectedEvent, setSelectedEvent] = useState("all");
    const [sortOption, setSortOption] =
        useState<SortOption>("newest");

    // Dialog state.
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingOutfit, setEditingOutfit] =
        useState<Outfit | null>(null);

    const [pageError, setPageError] = useState("");

    // Get the available styles for the filter.
    const availableStyles = useMemo(() => {
        return Array.from(
            new Set(
                outfits
                    .map((outfit) => outfit.outfitStyle)
                    .filter(Boolean),
            ),
        ).sort();
    }, [outfits]);

    // Get the available events for the filter.
    const availableEvents = useMemo(() => {
        return Array.from(
            new Set(
                outfits
                    .map((outfit) => outfit.outfitEvent)
                    .filter(Boolean),
            ),
        ).sort();
    }, [outfits]);

    // Search, filter, and sort the outfits.
    const filteredOutfits = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();

        const filtered = outfits.filter((outfit) => {
            const matchesSearch =
                !query ||
                outfit.outfitName.toLowerCase().includes(query) ||
                outfit.outfitDescription.toLowerCase().includes(query) ||
                outfit.outfitStyle.toLowerCase().includes(query) ||
                outfit.outfitEvent.toLowerCase().includes(query);

            const matchesStyle =
                selectedStyle === "all" ||
                outfit.outfitStyle === selectedStyle;

            const matchesEvent =
                selectedEvent === "all" ||
                outfit.outfitEvent === selectedEvent;

            return matchesSearch && matchesStyle && matchesEvent;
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

                case "style":
                    return a.outfitStyle.localeCompare(b.outfitStyle);

                case "event":
                    return a.outfitEvent.localeCompare(b.outfitEvent);

                case "newest":
                default:
                    return (
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    );
            }
        });
    }, [
        outfits,
        searchQuery,
        selectedStyle,
        selectedEvent,
        sortOption,
    ]);

    function openCreateDialog() {
        setEditingOutfit(null);
        setPageError("");
        setIsDialogOpen(true);
    }

     function openGenerateDialog() {
        setEditingOutfit(null);
        setPageError("");
        setIsDialogOpen(true);
    }

    function openEditDialog(outfit: Outfit) {
        setEditingOutfit(outfit);
        setPageError("");
        setIsDialogOpen(true);
    }

    function closeDialog() {
        setIsDialogOpen(false);
        setEditingOutfit(null);
    }

    async function handleSaveOutfit(input: SaveOutfitInput) {
        setPageError("");

        try {
            if (editingOutfit) {
                await updateOutfit({
                    ...input,
                    outfitID: editingOutfit.outfitID,
                });
            } else {
                await createOutfit(input);
            }

            closeDialog();
            router.refresh();
        } catch (error) {
            console.error("Save Outfit Error:", error);
            throw error;
        }
    }

    async function handleDeleteOutfit(outfitID: number) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this outfit?",
        );

        if (!confirmed) return;

        setPageError("");

        try {
            const deleted = await deleteOutfit(outfitID);

            if (deleted) {
                router.refresh();
            } else {
                setPageError("The outfit could not be found or deleted.");
            }
        } catch (error) {
            console.error("Delete Outfit Error:", error);

            setPageError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong while deleting the outfit.",
            );
        }
    }

    return (
        <main className="min-h-screen w-full pt-2 p-6 md:p-10 md:pt-2">
            {/* Page header */}
            <header className="flex items-center justify-between px-8 py-3 ">
                    <div className="ml-8">
                      <StailisticLogo  isButton={true} href='/dashboard'/>
            
                    </div>
                    <div className="flex flex-col items-center justify-between">
            
                      <h1 className="text-3xl font-bold text-stailistic-text mx-auto">
                        Outfitter
                      </h1>
                      <p className="mt-1 text-gray-500">
                        Create, organize, and manage your outfits.
                      </p>
                    </div>
                    <div className="flex gap-3"></div>
                    <div className="flex gap-3">
                        <Button size="lg" onClick={() => openGenerateDialog()}>
                        <WandSparkles />
                        <span className="hidden sm:inline">Create Outfit</span>
                      </Button>
                      <Button size="lg" onClick={() => openCreateDialog()}>
                        <Plus />
                        <span className="hidden sm:inline">Create Outfit</span>
                      </Button>
                    </div>
                  </header>
            <div className="mb-6 flex flex-col gap-3 lg:flex-row border-b pb-3 ">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search outfits..."
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-stailistic-blue"
                />

                <select
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-stailistic-blue"
                >
                    <option value="all">All Styles</option>

                    {availableStyles.map((style) => (
                        <option key={style} value={style}>
                            {style}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedEvent}
                    onChange={(e) => setSelectedEvent(e.target.value)}
                    className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-stailistic-blue"
                >
                    <option value="all">All Events</option>

                    {availableEvents.map((event) => (
                        <option key={event} value={event}>
                            {event}
                        </option>
                    ))}
                </select>

                <select
                    value={sortOption}
                    onChange={(e) =>
                        setSortOption(e.target.value as SortOption)
                    }
                    className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-stailistic-blue"
                >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">Name</option>
                    <option value="style">Style</option>
                    <option value="event">Event</option>
                </select>
            </div>

            {/* Result count */}
            <div className="mb-4 text-sm text-gray-500">
                Showing {filteredOutfits.length} of {outfits.length} outfits
            </div>

            {pageError && (
                <p
                    role="alert"
                    className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                    {pageError}
                </p>
            )}

            {/* Outfit cards */}
            {filteredOutfits.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredOutfits.map((outfit) => (
                        <OutfitterCard
                            key={outfit.outfitID}
                            outfit={outfit}
                            onEdit={openEditDialog}
                            onDelete={handleDeleteOutfit}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 px-6 py-20 text-center">
                    <h2 className="mb-2 text-xl font-semibold text-stailistic-text">
                        {outfits.length === 0
                            ? "No outfits yet"
                            : "No matching outfits"}
                    </h2>

                    <p className="mb-5 text-gray-500">
                        {outfits.length === 0
                            ? "Create your first outfit using items from your wardrobe."
                            : "Try changing your search or filters."}
                    </p>

                    {outfits.length === 0 && (
                        <button
                            type="button"
                            onClick={openCreateDialog}
                            className="cursor-pointer rounded-lg bg-stailistic-blue px-5 py-3 font-medium text-white hover:opacity-90"
                        >
                            Create Your First Outfit
                        </button>
                    )}
                </div>
            )}

            {/* Create/Edit dialog */}
            <CreateOutfitDialogue
                isOpen={isDialogOpen}
                onClose={closeDialog}
                wardrobeArticles={wardrobeArticles}
                editingOutfit={editingOutfit}
                onSave={handleSaveOutfit}
            />
        </main>
    );
}
