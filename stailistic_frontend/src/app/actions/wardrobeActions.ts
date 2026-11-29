"use server";

import { getWardrobeController } from "@/app/controllers/WardrobeController";
import {
  insertWardrobeItem,
  updateWardrobeItem,
  deleteWardrobeItem,
} from "@/services/WardrobeDatabaseService";
import { ClothingItem } from "@/types/wardrobe";
import { requireUserId } from "@/lib/session";

export async function loadWardrobe() {
  const userid = await requireUserId();
  return await getWardrobeController(userid);
}

export async function updateItem(
  itemId: string,
  updates: Partial<Omit<ClothingItem, "id" | "userid">>,
) {
  const userid = await requireUserId();
  return updateWardrobeItem(itemId, userid, updates);
}

export async function addItem(item: Omit<ClothingItem, "id">) {
  const userid = await requireUserId();
  return insertWardrobeItem(userid, item);
}

export async function deleteItem(itemId: string) {
  const userid = await requireUserId();
  const deleted = await deleteWardrobeItem(itemId, userid);
  return !!deleted;
}
