"use client";

import ProductCard from "@/features/catalog/ProductCard";
import { BorderTrail } from "@/components/core/border-trail";
import Link from "next/link";
import { useStore, refreshCatalog } from "@/features/store/useStore";


export default function LatestProducts({settings}:{settings:{title:string;mode:"auto"|"manual";slugs:string[]}}) {
  const {products:latestProducts,catalogStatus}=useStore();
  const selected = settings.mode === "manual" ? settings.slugs.flatMap(slug => latestProducts.filter(p=>p.slug===slug)) : latestProducts.slice(0,12);
  return (
    <section aria-labelledby="latest-title" className="mx-auto max-w-7xl px-4 pb-12 sm:px-8" dir="rtl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="latest-title" className="text-xl font-bold sm:text-2xl">{settings.title}</h2>
        <Link href="/shop" className="text-sm text-accent hover:underline">مشاهده همه</Link>
      </div>
      {catalogStatus === "loading" && <div role="status" className="relative mb-3 overflow-hidden rounded-xl border border-line bg-panel p-4 text-sm text-muted"><BorderTrail size={85}/><span className="relative">در حال بارگذاری تازه‌ترین محصولات…</span></div>}
      {catalogStatus === "error" && <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-panel p-4 text-sm"><span>دریافت محصولات به‌روز ممکن نشد.</span><button type="button" className="min-h-11 rounded-xl border border-line px-4 text-accent" onClick={()=>void refreshCatalog(true)}>تلاش مجدد</button></div>}
      <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {selected.map(p => (
          <li key={p.slug} className="w-[83%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
