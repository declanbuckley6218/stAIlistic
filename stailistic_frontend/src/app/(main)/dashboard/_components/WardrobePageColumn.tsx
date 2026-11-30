"use client";
import { useEffect, useMemo, useState } from "react";
import { PageColumnSearchBar, PageColumnSearchBarAndFilter } from "./PageColumnSearcher";
import ArticleBox from "./ArticleBox";
import ScrollableBox from "./ScrollColumn";
import { ClothingItem } from "@/types/wardrobe";
import { loadWardrobe } from "@/app/actions/wardrobeActions";
import { Filter, Funnel, Plus } from "lucide-react";
import UploadDialog from "@/components/wardrobe/UploadDialog";
import EditItemDialog from "@/components/wardrobe/EditItemDialog";
import { PageColumnHeader } from "./PageColumnHeader";
import { Button } from "@/components/ui/button";
import QuickFilter from "@/components/wardrobe/QuickFilter";
import FilterPopover, { SelectedFilters } from "@/components/wardrobe/FilterPopover";
import WardrobeSearchBar, {
  CLOTHING_CATEGORY_MAP,
} from "@/components/wardrobe/WardrobeSearchBar";

export default function WardrobePageColumn() {
  const [wardrobeItems, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSearch, setSearch] = useState("");
  useEffect(() => {
    async function fetchWardrobe() {
      try {
        const wardrobe = await loadWardrobe();
        setItems(wardrobe);
      } catch (error) {
        console.error("Failed to load wardrobe:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchWardrobe();
  }, []);

const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({});
const filteredItems = useMemo(() => {
    const terms = currentSearch
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return wardrobeItems.filter((item) => {
      const searchableText = [
        item.id,
        item.name,
        item.brand,
        item.color,
        item.type,
        item.material,
        item.size,
        ...(item.tags ?? []),
      ]
        .filter((value) => value != null)
        .join(" ")
        .toLowerCase();

      const matchesSearch = terms.every((term) =>
        searchableText.includes(term),
      );

      const matchesFilters = Object.entries(selectedFilters).every(
        ([groupKey, selectedOptions]) => {
          if (selectedOptions.length === 0) return true;

          const itemValue = (item as unknown as Record<string, unknown>)[
            groupKey
          ];

          const itemValues = Array.isArray(itemValue)
            ? itemValue.map(String)
            : itemValue != null
              ? [String(itemValue)]
              : [];
          if (groupKey === "type") {
            return selectedOptions.some((category) => {
              const categoryTypes = CLOTHING_CATEGORY_MAP[category] ?? [
                category,
              ];

              return categoryTypes.some((type) =>
                itemValues.some(
                  (value) => value.toLowerCase() === type.toLowerCase(),
                ),
              );
            });
          }

          return selectedOptions.some((option) =>
            itemValues.some(
              (value) => value.toLowerCase() === option.toLowerCase(),
            ),
          );
        },
      );

      return matchesSearch && matchesFilters;
    });
  }, [wardrobeItems, currentSearch, selectedFilters]);

  const [showUpload, setShowUpload] = useState(false);
  const [editingItem, setEditingItem] = useState<ClothingItem | null>(null);
  function photoEditPress(item: ClothingItem) {
    setEditingItem(item);
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-stailistictext-gray/20 bg-white shadow-sm">
      <PageColumnHeader>WARDROBE</PageColumnHeader>
      <div className="border-b-stailistictext-gray mb-5 pb-2 flex h-40 flex-col justify-around border-b px-2 md:mb-3">
        <div className="flex w-full flex-row py-3 gap-4">
          <div className="flex flex-col w-full mr-15 gap-2 px-auto">
            <PageColumnSearchBarAndFilter
              value={currentSearch}
              onChange={setSearch}
              selectedFilters={selectedFilters}
              setSelectedFilters={setSelectedFilters}
              placeholder="Search Wardrobe..."
            ></PageColumnSearchBarAndFilter>
            
          </div>
          
          <div className="ml-auto flex flex-row py-auto gap-4 justify-around">
            
          <Button size="lg" onClick={() => setShowUpload(true)}>
            <Plus />
            <span className="hidden sm:inline">Upload</span>
          </Button>
          </div>
        </div>
        <p className="px-3 text-xs text-gray-400">
          Showing {filteredItems.length} of {wardrobeItems.length} items
        </p>
      </div>

      <ScrollableBox>
      {loading ? (
        <p className="px-4 py-8 text-center text-gray-400">
            Loading wardrobe...
        </p>
    ) : filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <div key={item.id}>
              <ArticleBox attributes={item} editItem={photoEditPress} />
            </div>
          ))
        ) : (
          <p className="px-4 py-8 text-center text-gray-400">
            {currentSearch.trim()
              ? `No clothing items found for "${currentSearch}".`
              : "Your wardrobe is empty."}
          </p>
        )}
      </ScrollableBox>
      {showUpload && (
        <UploadDialog
          onClose={() => setShowUpload(false)}
          onAdded={(item) => setItems((prev) => [item, ...prev])}
        />
      )}
      {editingItem && (
        <EditItemDialog
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSaved={(updated) =>
            setItems((prev) =>
              prev.map((i) => (i.id === updated.id ? updated : i)),
            )
          }
          onDeleted={(deletedId) =>
            setItems((prev) => prev.filter((i) => i.id !== deletedId))
          }
        />
      )}
    </div>
  );
}
