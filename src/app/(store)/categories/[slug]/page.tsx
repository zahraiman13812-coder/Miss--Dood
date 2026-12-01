import {getCms} from "@/lib/site-cms";
import CategoryGrid from "@/components/home/CategoryGrid";
import {notFound} from "next/navigation";
import Link from "next/link";
import type {Metadata} from "next";
export const dynamic="force-dynamic";
type Props={params:Promise<{slug:string}>};
async function category(params:Props['params']) {const {slug}=await params;return (await getCms()).catalog.categories.find(c=>c.slug===slug);}
export async function generateMetadata({params}:Props):Promise<Metadata>{const c=await category(params);if(!c)return {robots:{index:false,follow:false}};return {title:c.label,description:`برندهای دسته ${c.label} در میس دود`,alternates:{canonical:`/categories/${c.slug}`}};}
export default async function CategoryPage({params}:Props){const c=await category(params);if(!c)notFound();return <main className="mx-auto max-w-7xl py-8"><div className="px-4 pb-6"><Link href="/" className="text-accent">خانه / دسته‌بندی‌ها</Link><h1 className="mt-4 text-2xl font-black">{c.label}</h1><Link className="text-accent" href={`/shop?category=${c.slug}`}>همه محصولات دسته</Link></div>{c.brands.length?<CategoryGrid categories={c.brands} parent={c.slug} heading="برندها"/>:<p className="px-4">هنوز برندی برای این دسته ثبت نشده است.</p>}</main>}
