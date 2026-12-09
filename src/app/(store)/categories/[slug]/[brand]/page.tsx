import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {getCms} from "@/lib/site-cms";
import {getPublicCatalog} from "@/lib/public-catalog";
import ShopCatalog from "@/features/catalog/ShopCatalog";

export const dynamic = "force-dynamic";
type Props = {params: Promise<{slug: string; brand: string}>};

async function lookup(params: Props["params"]) {
  const {slug, brand: brandSlug} = await params;
  const {catalog} = await getCms();
  const category = catalog.categories.find(c => c.slug === slug);
  return {category, brand: category?.brands.find(b => b.slug === brandSlug), catalog};
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {category, brand} = await lookup(params);
  if (!category || !brand) return {robots: {index: false, follow: false}};
  const {products} = await getPublicCatalog();
  const hasProducts = products.some(p => p.category === category.slug && p.brand === brand.slug);
  const url = `/categories/${category.slug}/${brand.slug}`;
  const title = `${brand.label} | ${category.label}`;
  const description = `مشاهده مشخصات و فهرست محصولات ${brand.label} در دسته ${category.label} میس دود.`;
  return {
    title,
    description,
    alternates: {canonical: url},
    openGraph: {title, description, url},
    ...(!hasProducts ? {robots: {index: false, follow: true}} : {}),
  };
}

export default async function BrandPage({params}: Props) {
  const {category, brand, catalog} = await lookup(params);
  if (!category || !brand) notFound();
  const {products, stock} = await getPublicCatalog();
  const categoryProducts = products.filter(p => p.category === category.slug && p.brand === brand.slug);
  return <>
    <nav className="mx-auto w-full max-w-7xl px-4 pt-5" aria-label="دسته‌بندی">
      <Link href={`/categories/${category.slug}`}>{category.label}</Link>
      <span> / {brand.label}</span>
    </nav>
    <ShopCatalog params={{category: category.slug, brand: brand.slug}}
      cmsCategories={catalog.categories} initialProducts={categoryProducts} initialStock={stock}/>
  </>;
}
