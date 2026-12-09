import { getCms } from "@/lib/site-cms";
import { getPublicCatalog } from "@/lib/public-catalog";
import CategoryGrid from "@/components/home/CategoryGrid";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
type Props = {params: Promise<{slug: string}>};
async function category(params: Props["params"]) {
  const {slug} = await params;
  return (await getCms()).catalog.categories.find(c => c.slug === slug);
}
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const c = await category(params);
  if (!c) return {robots: {index: false, follow: false}};
  const {products} = await getPublicCatalog();
  const hasProducts = products.some(p => p.category === c.slug);
  const description = `مشاهده محصولات و برندهای دسته ${c.label} در میس دود.`;
  return {
    title: c.label,
    description,
    alternates: {canonical: `/categories/${c.slug}`},
    openGraph: {title: c.label, description, url: `/categories/${c.slug}`},
    ...(!hasProducts ? {robots: {index: false, follow: true}} : {}),
  };
}
export default async function CategoryPage({params}: Props) {
  const c = await category(params);
  if (!c) notFound();
  const {products} = await getPublicCatalog();
  const categoryProducts = products.filter(p => p.category === c.slug);
  return <main className="mx-auto max-w-7xl py-8">
    <div className="px-4 pb-6">
      <Link href="/" className="text-accent">خانه / دسته‌بندی‌ها</Link>
      <h1 className="mt-4 text-2xl font-black">{c.label}</h1>
      <p className="mt-3 text-sm text-muted">مشاهده برندها و محصولات دسته {c.label} در میس دود.</p>
      <Link className="mt-3 inline-block text-accent" href={`/shop?category=${encodeURIComponent(c.slug)}`}>همه محصولات دسته</Link>
    </div>
    {c.brands.length ? <CategoryGrid categories={c.brands} parent={c.slug} heading="برندها"/> : <p className="px-4">هنوز برندی برای این دسته ثبت نشده است.</p>}
    <section className="px-4 pb-8" aria-labelledby="category-products-title">
      <h2 id="category-products-title" className="mb-4 text-xl font-black">محصولات {c.label}</h2>
      {categoryProducts.length ? <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categoryProducts.slice(0, 18).map(product => <li key={product.slug}>
          <Link href={`/products/${product.slug}`} className="block rounded-xl border border-line bg-panel p-4 text-accent hover:border-accent">
            <span className="font-bold">{product.name}</span>
            {product.description && <p className="mt-2 line-clamp-2 text-sm leading-7 text-muted">{product.description}</p>}
          </Link>
        </li>)}
      </ul> : <p className="text-sm text-muted">در حال حاضر محصول فعالی در این دسته موجود نیست.</p>}
    </section>
  </main>;
}
