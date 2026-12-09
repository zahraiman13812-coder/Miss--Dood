import { permanentRedirect } from "next/navigation";

// Keep the legacy /products listing from competing with /shop as a duplicate.
// Preserve known catalog filters in links/bookmarks where possible.
type Query = Record<string, string | string[] | undefined>;
const filters = new Set(["q", "category", "brand", "sort", "page", "minPrice", "maxPrice", "budget", "available"]);
export default async function LegacyProducts({searchParams}: {searchParams: Promise<Query>}) {
  const query = await searchParams;
  const target = new URLSearchParams();
  for (const [key, raw] of Object.entries(query)) {
    if (!filters.has(key)) continue;
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value && value.length <= 150) target.set(key, value);
  }
  permanentRedirect(`/shop${target.size ? `?${target}` : ""}`);
}
