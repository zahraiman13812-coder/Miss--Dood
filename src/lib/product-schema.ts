import { absoluteSiteUrl, seoDescription } from "@/lib/seo";
import type { CatalogItem } from "@/features/store/store";

// Google does not allow product rich results promoting tobacco or vaping goods.
// This is a rich-result limitation, not a noindex instruction for HTML pages.
const restrictedCategories = new Set(["cigarettes", "tobacco", "pods", "e-liquid", "nic-salt", "hookah"]);

/** Only publish an Offer for a real, displayed price. Never invent reviews or ratings. */
export function buildProductStructuredData(product: CatalogItem, stock: number, brandLabel?: string): Record<string, unknown> | null {
  if (restrictedCategories.has(product.category)) return null;
  const price = product.priceToman;
  if (price === null || !Number.isSafeInteger(price) || price <= 0 || price > Number.MAX_SAFE_INTEGER / 10) return null;
  const url = absoluteSiteUrl(`/products/${encodeURIComponent(product.slug)}`);
  const image = product.image.startsWith("/") && !product.image.startsWith("//")
    ? absoluteSiteUrl(product.image)
    : /^https:\/\/[^\s<>"']+$/.test(product.image) ? product.image : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    url,
    ...(product.description.trim() ? {description: seoDescription(product.description)} : {}),
    ...(image ? {image: [image]} : {}),
    ...(brandLabel ? {brand: {"@type": "Brand", name: brandLabel}} : {}),
    offers: {
      "@type": "Offer",
      url,
      price: price * 10, // DB/UI uses toman; ISO 4217 IRR represents rial.
      priceCurrency: "IRR",
      availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
}
