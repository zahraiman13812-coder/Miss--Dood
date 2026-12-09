import type { MetadataRoute } from "next";
import { getCms } from "@/lib/site-cms";
import { db } from "@/lib/db";
import { SITE_ORIGIN } from "@/lib/seo";

// Read product URLs at request time; don't depend on the database during builds.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    {url: `${SITE_ORIGIN}/`, changeFrequency: "weekly", priority: 1},
    {url: `${SITE_ORIGIN}/shop`, changeFrequency: "daily", priority: 0.9},
    {url: `${SITE_ORIGIN}/decor`, changeFrequency: "weekly", priority: 0.7},
    {url: `${SITE_ORIGIN}/about`, changeFrequency: "monthly", priority: 0.4},
    {url: `${SITE_ORIGIN}/contact`, changeFrequency: "monthly", priority: 0.4},
    {url: `${SITE_ORIGIN}/help`, changeFrequency: "monthly", priority: 0.5},
  ];
  // Fail the request if CMS/DB is unavailable. A 200 response with only the
  // static URLs would falsely suggest that hundreds of products disappeared.
  const {catalog} = await getCms();
  const result = await db().query<{slug: string; category: string; brand: string; updated_at: Date}>(
    `SELECT slug, category, brand, updated_at FROM products
     WHERE active = true AND deleted_at IS NULL
     ORDER BY updated_at DESC LIMIT 10000`,
  );
  const categoriesWithProducts = new Set(result.rows.map(p => p.category));
  const brandsWithProducts = new Set(result.rows.map(p => `${p.category}:${p.brand}`));
  for (const category of catalog.categories) {
    if (!categoriesWithProducts.has(category.slug)) continue;
    pages.push({url: `${SITE_ORIGIN}/categories/${encodeURIComponent(category.slug)}`, changeFrequency: "weekly"});
    for (const brand of category.brands) {
      if (brandsWithProducts.has(`${category.slug}:${brand.slug}`)) {
        pages.push({
          url: `${SITE_ORIGIN}/categories/${encodeURIComponent(category.slug)}/${encodeURIComponent(brand.slug)}`,
          changeFrequency: "weekly",
        });
      }
    }
  }
  for (const product of result.rows) {
    if (!/^[a-z0-9][a-z0-9-]{0,119}$/.test(product.slug)) continue;
    pages.push({
      url: `${SITE_ORIGIN}/products/${encodeURIComponent(product.slug)}`,
      lastModified: product.updated_at,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }
  return pages;
}
