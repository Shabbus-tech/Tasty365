"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

export interface Banner {
  title: string;
  text: string;
  href: string;
  image: string;
  cta: string;
}

/** Swipeable banners (scroll-snap, no auto-play) with dot indicators. */
export function BannerCarousel({ banners, label, onDark = false }: { banners: Banner[]; label: string; onDark?: boolean }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };
  return (
    <section aria-roledescription="carousel" aria-label={label} className="space-y-2">
      <ul
        ref={track}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl shadow-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {banners.map((b, i) => (
          <li key={b.href} className="relative w-full shrink-0 snap-start" aria-roledescription="slide" aria-label={`${i + 1} of ${banners.length}`}>
            <Link href={b.href} className="relative flex aspect-[16/7] min-h-36 items-center overflow-hidden bg-surface md:aspect-auto md:h-64">
              <Image src={b.image} alt="" fill sizes="(min-width: 768px) 1100px, 100vw" className="object-cover object-right" priority={i === 0} />
              {/* White fade so the headline stays readable over the photo. */}
              <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-surface from-20% via-surface/75 via-45% to-transparent to-75%" />
              <span className="relative max-w-[60%] space-y-1 px-5 md:px-8">
                <span className="block text-xl font-bold leading-tight text-primary md:text-3xl">{b.title}</span>
                <span className="block text-sm text-text-muted md:text-base">{b.text}</span>
                <span className="mt-2 inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-on-accent md:text-sm">{b.cta}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex justify-center gap-1.5">
        {banners.map((b, i) => (
          <button
            key={b.href}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}: ${b.title}`}
            aria-current={i === active}
            className={`h-2 rounded-full transition-all ${i === active ? `w-6 ${onDark ? "bg-accent-light" : "bg-primary"}` : `w-2 ${onDark ? "bg-surface/60" : "bg-border"}`}`}
          />
        ))}
      </div>
    </section>
  );
}
