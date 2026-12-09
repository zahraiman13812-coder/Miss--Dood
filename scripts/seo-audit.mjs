import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (f) => readFileSync(join(root, f), "utf8");
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };

const seo = read("src/lib/seo.ts");
const robots = read("src/app/robots.ts");
const sitemap = read("src/app/sitemap.ts");
const product = read("src/app/(store)/products/[slug]/page.tsx");
const publicCatalog = read("src/lib/public-catalog.ts");
const productSchema = read("src/lib/product-schema.ts");
const shopCatalog = read("src/features/catalog/ShopCatalog.tsx");
const shopPage = read("src/app/(store)/shop/page.tsx");
const layout = read("src/app/layout.tsx");
check(seo.includes("https://missdood.ir"), "Origin must match canonical production domain");
check(robots.includes("/sitemap.xml"), "robots must reference sitemap");
check(!robots.includes('"/cart"') && !robots.includes('"/login"'), "HTML pages with noindex must not be blocked from crawling");
check(sitemap.includes("active = true AND deleted_at IS NULL"), "Sitemap must exclude archived/inactive items");
check(publicCatalog.includes("products.active=true AND products.deleted_at IS NULL"), "Metadata and SSR must exclude archived/inactive items");
for (const f of ["admin", "account", "cart", "checkout", "login", "orders", "favorites", "compare"]) {
  const route = `src/app/(store)/${f}/layout.tsx`;
  check(existsSync(join(root, route)) && /index:\s*false/.test(read(route)), `${route} must set noindex`);
}
for (const f of ["opengraph-image.png", "twitter-image.png", "apple-icon.png", "favicon.ico"]) {
  check(existsSync(join(root, "src/app", f)), `Missing social/icon asset: ${f}`);
}
check(layout.includes('lang="fa"') && layout.includes('dir="rtl"'), "HTML language/direction required");
check(layout.includes("metadataBase"), "metadataBase required");
check(product.includes("generateMetadata"), "Product pages need dynamic metadata");

// Regression checks for frequently missed SEO/compiler issues.
const decorPage = read("src/app/(store)/decor/page.tsx");
const decorClient = read("src/features/decor/DecorCatalog.tsx");
check(!decorPage.includes('"use client"'), "Decor metadata must stay in a server component");
check(decorClient.startsWith('"use client"'), "Decor interactive catalog must be a client component");
check(decorPage.includes("export const metadata"), "Decor page must provide metadata");
check(decorClient.includes('alt={p.name}'), "Decor images need descriptive alternative text");
check(shopPage.includes("generateMetadata") && shopPage.includes("index: false"), "Search/filter result variants must be noindex");
check(product.includes('BreadcrumbList'), "Product pages need BreadcrumbList JSON-LD");
check(productSchema.includes('"@type": "Product"'), "Product structured data helper must exist");
check(productSchema.includes("offers:") && productSchema.includes("priceCurrency"), "Structured product offers must have price and ISO currency");
check(productSchema.includes("restrictedCategories") && productSchema.includes("price === null"), "Do not expose restricted or unpriced products as rich results");
check(product.includes("getPublicProduct") && product.includes("initialProduct="), "Product HTML must have server-loaded content");
check(shopPage.includes("getPublicCatalog") && shopCatalog.includes("showCatalog &&"), "Shop HTML must render products before hydration");
check(!sitemap.includes("catch (error)"), "Sitemap must not silently turn into partial XML on database failure");
check(read("src/app/(store)/products/page.tsx").includes("permanentRedirect"), "Legacy listing should redirect to canonical /shop");
check(existsSync(join(root, "scripts/seo-live-check.mjs")), "Live SEO audit script must exist");

if (errors.length) {
  for (const e of errors) console.error(`FAIL: ${e}`);
  process.exitCode = 1;
} else console.log("SEO source audit passed (live crawl / Search Console still required)");
