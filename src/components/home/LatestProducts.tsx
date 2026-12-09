"use client";

import ProductCard from "@/features/catalog/ProductCard";
import { BorderTrail } from "@/components/core/border-trail";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useStore, refreshCatalog } from "@/features/store/useStore";
import type { CatalogItem } from "@/features/store/store";


export default function LatestProducts({settings,initialProducts=[],brandNames={}}:{settings:{title:string;mode:"auto"|"manual";slugs:string[]};initialProducts?:CatalogItem[];brandNames?:Record<string,string>}) {
  const {products:liveProducts,catalogStatus}=useStore();
  const latestProducts = catalogStatus === "ready" ? liveProducts : initialProducts;
  const selected = settings.mode === "manual" ? settings.slugs.flatMap(slug => latestProducts.filter(p=>p.slug===slug)) : latestProducts.slice(0,12);
  const [paused,setPaused] = useState(false);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    let timer: number;
    let touching = false;
    function schedule() {
      window.clearTimeout(timer);
      timer = window.setTimeout(advance, 5000);
    }
    function advance() {
      if (!list) return;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!paused && !document.hidden && !touching && !reduced && !list.matches(":focus-within") &&
          !(matchMedia("(hover: hover)").matches && list.matches(":hover"))) {
        const card = list.firstElementChild;
        if (card && list.scrollWidth > list.clientWidth + 2) {
          const end = Math.abs(list.scrollLeft) + list.clientWidth >= list.scrollWidth - 2;
          const step = card.getBoundingClientRect().width + (parseFloat(getComputedStyle(list).columnGap) || 0);
          list.scrollTo({left: end ? 0 : list.scrollLeft - step, behavior: "smooth"});
        }
      }
      schedule();
    }
    function start() { touching = true; }
    function finish() { touching = false; schedule(); }
    list.addEventListener("pointerdown", start);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    list.addEventListener("scroll", schedule, {passive: true});
    schedule();
    return () => {
      window.clearTimeout(timer);
      list.removeEventListener("pointerdown", start);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      list.removeEventListener("scroll", schedule);
    };
  }, [paused, selected.length]);

  return (
    <section aria-labelledby="latest-title" className="mx-auto max-w-7xl px-4 pb-12 sm:px-8" dir="rtl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="latest-title" className="text-xl font-bold sm:text-2xl">{settings.title}</h2>
        <div className="flex items-center gap-3"><button type="button" className="grid size-10 place-items-center rounded-full border border-line text-accent" aria-label={paused?"ادامه حرکت خودکار":"توقف حرکت خودکار"} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button><Link href="/shop" className="text-sm text-accent hover:underline">مشاهده همه</Link></div>
      </div>
      {catalogStatus === "loading" && selected.length === 0 && <div role="status" className="relative mb-3 overflow-hidden rounded-xl border border-line bg-panel p-4 text-sm text-muted"><BorderTrail size={85}/><span className="relative">در حال بارگذاری تازه‌ترین محصولات…</span></div>}
      {catalogStatus === "error" && <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-panel p-4 text-sm"><span>دریافت محصولات به‌روز ممکن نشد.</span><button type="button" className="min-h-11 rounded-xl border border-line px-4 text-accent" onClick={()=>void refreshCatalog(true)}>تلاش مجدد</button></div>}
      <ul ref={track} className="flex snap-x snap-mandatory gap-4 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {selected.map(p => (
          <li key={p.slug} className="w-[83%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]">
            <ProductCard product={p} brandLabel={brandNames[p.brand]}/>
          </li>
        ))}
      </ul>
    </section>
  );
}
