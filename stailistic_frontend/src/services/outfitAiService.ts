import "server-only";
import { ClothingItem } from "@/types/wardrobe";
import { OutfitSuggestion } from "@/types/outfits";

const RULES = `You are a stylist. Build one outfit using only the given wardrobe items.
Formal, Interview: prefer a shirt or blouse, pants or a skirt, and dress shoes.
Casual, Class: prefer a t-shirt or hoodie, jeans or shorts, and sneakers.
Party: prefer the most stylish items. Gym: prefer athletic items.
Pick 3 to 5 items. Reply with JSON only:
{"outfitName": "", "outfitDescription": "why these items work together, under 400 characters", "outfitStyle": "", "itemIDs": []}`;

export async function suggestOutfit(
  wardrobe: ClothingItem[],
  occasion: string,
): Promise<OutfitSuggestion> {
  if (wardrobe.length < 3) {
    throw new Error("Add at least 3 clothing items to your wardrobe first.");
  }

  const question = `What should I wear for a ${occasion} occasion?`;
  const items = wardrobe.map(({ id, name, type, color, material, tags }) => ({
    id,
    name,
    type,
    color,
    material,
    tags,
  }));

  const key = process.env.AI_API_KEY ?? "";
  const response = await fetch(`${process.env.AI_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      "api-key": key,
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL,
      messages: [
        { role: "system", content: RULES },
        {
          role: "user",
          content: `${question}\nWardrobe: ${JSON.stringify(items)}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    console.error("AI request failed:", response.status, await response.text());
    throw new Error("AI service not available. Please try again.");
  }

  const content: string =
    (await response.json()).choices?.[0]?.message?.content ?? "";
  const answer = JSON.parse(content.match(/\{[\s\S]*\}/)?.[0] ?? "{}");
  const picked = (answer.itemIDs ?? []).map(String);
  const itemIDs = wardrobe
    .filter((item) => picked.includes(String(item.id)))
    .map((item) => item.id);

  if (itemIDs.length < 3) {
    throw new Error("AI could not build an outfit. Please try again.");
  }

  return {
    question,
    outfitName: String(answer.outfitName ?? `${occasion} outfit`).slice(0, 60),
    outfitDescription: String(answer.outfitDescription ?? "").slice(0, 500),
    outfitStyle: String(answer.outfitStyle ?? "").slice(0, 40),
    outfitEvent: occasion,
    itemIDs,
  };
}
