import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicProduct } from "@/lib/public-catalog";
import { getCms } from "@/lib/site-cms";
import { absoluteSiteUrl, seoDescription, SITE_NAME } from "@/lib/seo";
import { buildProductStructuredData } from "@/lib/product-schema";
import { brands } from "@/data/brands";
import ProductDetail from "@/features/catalog/ProductDetail";

export const dynamic = "force-dynamic";
type Props = {params: Promise<{slug: string}>};

export default async function ProductPage({params}: Props) {
  const {slug} = await params;
  const record = await getPublicProduct(slug);
  if (!record) notFound();
  const {product, stock} = record;
  const catalog = (await getCms()).catalog;
  const category = catalog.categories.find(c => c.slug === product.category);
  const brandLabel = category?.brands.find(b => b.slug === product.brand)?.label
    ?? brands.find(b => b.slug === product.brand)?.name;
  const url = absoluteSiteUrl(`/products/${slug}`);
  const productSchema = buildProductStructuredData(product, stock, brandLabel);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {"@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteSiteUrl("/")},
      {"@type": "ListItem", position: 2, name: "فروشگاه", item: absoluteSiteUrl("/shop")},
      {"@type": "ListItem", position: 3, name: product.name, item: url},
    ],
  };
  return <>
    {productSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(productSchema).replace(/</g, "\\u003c"),
    }}/>}
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c"),
    }}/>
    <ProductDetail slug={slug} initialProduct={product} initialStock={stock}
      initialBrandName={brandLabel} initialCategoryName={category?.label}/>
  </>;
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params;
  const record = await getPublicProduct(slug);
  if (!record) return {title: "محصول یافت نشد", robots: {index: false, follow: false}};
  const product = record.product;
  const description = seoDescription(product.description, `مشخصات و اطلاعات محصول ${product.name} در میس دود.`);
  const canonical = `/products/${slug}`;
  const safeImage = product.image.startsWith("/") && !product.image.startsWith("//")
    ? absoluteSiteUrl(product.image)
    : /^https:\/\/[^\s<>"']+$/.test(product.image) ? product.image : undefined;
  return {
    title: product.name,
    description,
    alternates: {canonical},
    openGraph: {type: "website", title: product.name, description, url: canonical,
      ...(safeImage ? {images: [{url: safeImage, alt: product.name}]} : {})},
    twitter: {card: "summary_large_image", title: product.name, description,
      ...(safeImage ? {images: [safeImage]} : {})},
  };
}
