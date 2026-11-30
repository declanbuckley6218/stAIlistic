
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { X, Check, WandSparkles } from "lucide-react";

import { OCCASIONS, Outfit, SaveOutfitInput } from "@/types/outfits";
import { generateOutfit } from "@/app/actions/outfitterActions";
import { ClothingItem } from "@/types/wardrobe";

interface CreateOutfitDialogueProps {
    isOpen: boolean;
    onClose: () => void;
    wardrobeArticles: ClothingItem[];
    editingOutfit: Outfit | null;
    onSave: (input: SaveOutfitInput) => Promise<void>;
    aiMode?: boolean;
}

export default function CreateOutfitDialogue({
    isOpen,
    onClose,
    wardrobeArticles,
    editingOutfit,
    onSave,
    aiMode,
}: CreateOutfitDialogueProps) {
    const [outfitName, setOutfitName] = useState("");
    const [outfitDescription, setOutfitDescription] = useState("");
    const [outfitStyle, setOutfitStyle] = useState("");
    const [outfitEvent, setOutfitEvent] = useState("");
    const [selectedItemIDs, setSelectedItemIDs] = useState<ClothingItem["id"][]>([]);

    const [occasion, setOccasion] = useState(OCCASIONS[0]);
    const [generating, setGenerating] = useState(false);
    const [aiQuestion, setAiQuestion] = useState("");

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Reset the form when opening or switching between outfits.
    useEffect(() => {
        if (!isOpen) return;

        setOutfitName(editingOutfit?.outfitName ?? "");
        setOutfitDescription(editingOutfit?.outfitDescription ?? "");
        setOutfitStyle(editingOutfit?.outfitStyle ?? "");
        setOutfitEvent(editingOutfit?.outfitEvent ?? "");
        setSelectedItemIDs(editingOutfit?.outfitArticles.map((item) => item.id) ?? [],);
        setAiQuestion("");
        setError("");
    }, [isOpen, editingOutfit]);

    if (!isOpen) return null;

    function toggleItem(itemID: ClothingItem["id"]) {
    setSelectedItemIDs((current) =>
        current.includes(itemID)
            ? current.filter((id) => id !== itemID)
            : [...current, itemID],
    );}

    async function handleGenerate() {
        setError("");
        setGenerating(true);

        try {
            const suggestion = await generateOutfit(occasion);

            setOutfitName(suggestion.outfitName);
            setOutfitDescription(suggestion.outfitDescription);
            setOutfitStyle(suggestion.outfitStyle);
            setOutfitEvent(suggestion.outfitEvent);
            setSelectedItemIDs(suggestion.itemIDs);
            setAiQuestion(suggestion.question);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while generating the outfit.",
            );
        } finally {
            setGenerating(false);
        }
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (!outfitName.trim()) {
            setError("Please enter an outfit name.");
            return;
        }

        if (selectedItemIDs.length < 3) {
            setError("Please select at least 3 clothing items.");
            return;
        }

        setSaving(true);

        try {
            await onSave({
                outfitID: editingOutfit?.outfitID,
                outfitName: outfitName.trim(),
                outfitDescription: outfitDescription.trim(),
                outfitStyle: outfitStyle.trim(),
                outfitEvent: outfitEvent.trim(),
                itemIDs: selectedItemIDs,
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while saving the outfit.",
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !saving) {
                    onClose();
                }
            }}
        >
            <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-5">
                    <div>
                        <h2 className="text-xl font-semibold text-stailistic-text">
                            {editingOutfit ? "Edit Outfit" : "Create Outfit"}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Choose clothing items from your wardrobe.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close dialog"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                    >
                        <X size={22} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 space-y-5 overflow-y-auto p-5">
                        {aiMode && !editingOutfit && (
                            <div className="rounded-lg border border-stailistictext-blue/40 bg-stailistic-blue-faint p-4">
                                <label
                                    htmlFor="occasion"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Ask AI: what should I wear for this occasion?
                                </label>

                                <div className="flex gap-3">
                                    <select
                                        id="occasion"
                                        value={occasion}
                                        onChange={(e) => setOccasion(e.target.value)}
                                        className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-stailistic-blue"
                                    >
                                        {OCCASIONS.map((o) => (
                                            <option key={o}>{o}</option>
                                        ))}
                                    </select>

                                    <button
                                        type="button"
                                        onClick={handleGenerate}
                                        disabled={generating}
                                        className="flex items-center gap-2 rounded-lg bg-stailistictext-blue px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
                                    >
                                        <WandSparkles size={18} />
                                        {generating ? "Asking AI..." : "Generate"}
                                    </button>
                                </div>

                                {aiQuestion && (
                                    <div className="mt-3 text-sm text-gray-700">
                                        <p className="font-medium">You asked: {aiQuestion}</p>
                                        <p className="mt-1">AI answered: {outfitDescription}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Outfit name */}
                        <div>
                            <label
                                htmlFor="outfitName"
                                className="mb-1 block text-sm font-medium text-gray-700"
                            >
                                Outfit Name *
                            </label>

                            <input
                                id="outfitName"
                                type="text"
                                value={outfitName}
                                onChange={(e) => setOutfitName(e.target.value)}
                                placeholder="e.g. Casual Weekend"
                                maxLength={60}
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-stailistic-blue"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label
                                htmlFor="outfitDescription"
                                className="mb-1 block text-sm font-medium text-gray-700"
                            >
                                Description
                            </label>

                            <textarea
                                id="outfitDescription"
                                value={outfitDescription}
                                onChange={(e) =>
                                    setOutfitDescription(e.target.value)
                                }
                                placeholder="Describe this outfit..."
                                maxLength={500}
                                rows={3}
                                className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-stailistic-blue"
                            />
                        </div>

                        {/* Style and event */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="outfitStyle"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Style
                                </label>

                                <input
                                    id="outfitStyle"
                                    type="text"
                                    value={outfitStyle}
                                    onChange={(e) =>
                                        setOutfitStyle(e.target.value)
                                    }
                                    placeholder="e.g. Casual"
                                    maxLength={40}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-stailistic-blue"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="outfitEvent"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Event
                                </label>

                                <input
                                    id="outfitEvent"
                                    type="text"
                                    value={outfitEvent}
                                    onChange={(e) =>
                                        setOutfitEvent(e.target.value)
                                    }
                                    placeholder="e.g. Everyday"
                                    maxLength={60}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-stailistic-blue"
                                />
                            </div>
                        </div>

                        {/* Wardrobe selection */}
                        <div>
                            <div className="mb-3 flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold text-stailistic-text">
                                        Select Clothing Items
                                    </h3>

                                    <p className="text-sm text-gray-500">
                                        Select at least 3 items.
                                    </p>
                                </div>

                                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                                    {selectedItemIDs.length} selected
                                </span>
                            </div>

                            {wardrobeArticles.length > 0 ? (
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {wardrobeArticles.map((item) => {
                                        const selected = selectedItemIDs.includes(item.id);
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => toggleItem(item.id)}
                                                aria-pressed={selected}
                                                className={`relative overflow-hidden rounded-lg border-2 text-left transition-colors ${
                                                    selected
                                                        ? "border-stailistic-blue bg-blue-50"
                                                        : "border-gray-200 hover:border-gray-400"
                                                }`}
                                            >
                                                <div className="relative aspect-square bg-gray-100">
                                                    <Image
                                                        src={
                                                            item.image ||
                                                            "/NoImageFound.png"
                                                        }
                                                        alt={item.name}
                                                        fill
                                                        sizes="(max-width: 640px) 50vw, 200px"
                                                        className="object-cover"
                                                        unoptimized
                                                    />

                                                    {selected && (
                                                        <div className="absolute right-2 top-2 rounded-full bg-stailistic-blue p-1 text-white">
                                                            <Check size={16} />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="p-2">
                                                    <p className="truncate text-sm font-medium text-stailistic-text">
                                                        {item.name}
                                                    </p>

                                                    <p className="truncate text-xs text-gray-500">
                                                        {item.brand || item.type}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                                    Your wardrobe is empty. Add clothing items
                                    before creating an outfit.
                                </div>
                            )}
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                            >
                                {error}
                            </p>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-gray-200 p-5">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border bg-gray-50 border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving || wardrobeArticles.length < 3 || selectedItemIDs.length < 3}
                            className="rounded-lg bg-stailistic-blue-muted px-5 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : editingOutfit
                                  ? "Save Changes"
                                  : "Create Outfit"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
