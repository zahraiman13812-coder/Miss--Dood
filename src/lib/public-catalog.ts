import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { CatalogItem } from "@/features/store/store";

/** Shared, request-cached public catalog data used by HTML and the JSON API.
 * Keeping the initial HTML populated prevents crawler-visible loading-only pages.
 * Do not cache database failures or return a fake empty catalog on failure.
 */
type ProductRow = Omit<CatalogItem, "specs" | "images"> & {
  stock: number;
  specs: unknown;
  images: unknown;
};

const productColumns = `slug, category, brand, name, description, image,
  price_toman::float8 AS "priceToman", stock, specs,
  COALESCE((SELECT json_agg(i.src ORDER BY i.sort_order,i.id)
    FROM product_images i WHERE i.product_slug=products.slug),'[]'::json) AS images,
  review_stats.rating, review_stats."reviewCount"`;
const reviewJoin = `LEFT JOIN LATERAL
  (SELECT round(avg(r.rating)::numeric,1)::float8 AS rating,
  count(*)::int AS "reviewCount"
  FROM product_reviews r
  WHERE r.product_slug=products.slug AND r.state='approved') review_stats ON true`;
const liveProducts = "products.active=true AND products.deleted_at IS NULL";

function normalize(row: ProductRow): CatalogItem {
  const {stock: _stock, ...item} = row;
  void _stock;
  return {
    ...item,
    brand: item.brand || "",
    description: item.description || "",
    image: item.image || "/images/placeholder.webp",
    priceToman: typeof item.priceToman === "number" && Number.isSafeInteger(item.priceToman)
      ? item.priceToman : null,
    specs: Array.isArray(item.specs) ? item.specs : [],
    images: Array.isArray(item.images) ? item.images.filter((value): value is string => typeof value === "string") : [],
  };
}

async function queryCatalog(): Promise<{products: CatalogItem[]; stock: Record<string, number>}> {
  const result = await db().query<ProductRow>(`SELECT ${productColumns}
    FROM products ${reviewJoin} WHERE ${liveProducts}
    ORDER BY products.updated_at DESC, products.name`);
  return {
    products: result.rows.map(normalize),
    stock: Object.fromEntries(result.rows.map(row => [row.slug, row.stock])),
  };
}

async function queryProduct(slug: string): Promise<{product: CatalogItem; stock: number} | null> {
  if (!/^[a-z0-9][a-z0-9-]{0,119}$/.test(slug)) return null;
  const result = await db().query<ProductRow>(`SELECT ${productColumns}
    FROM products ${reviewJoin} WHERE ${liveProducts} AND products.slug=$1`, [slug]);
  const row = result.rows[0];
  return row ? {product: normalize(row), stock: row.stock} : null;
}

export const getPublicCatalog = cache(queryCatalog);
export const getPublicProduct = cache(queryProduct);
