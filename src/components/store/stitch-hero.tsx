"use client";

import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import type { PublicStoreSettings } from "@/types/store";

interface StitchHeroProps {
  settings?: PublicStoreSettings | null;
}

const QUICK_AGE_LINKS = [
  { label: "Ages 1–2 · Toddlers", labelBn: "১–২ বছর · টডলার", age: "1-2", featured: false },
  { label: "Ages 3–5 · Preschool", labelBn: "৩–৫ বছর · প্রিস্কুল", age: "3-5", featured: true },
  { label: "Ages 6–8 · Builders", labelBn: "৬–৮ বছর · বিল্ডার্স", age: "6-8", featured: false },
  { label: "Ages 9–12 · STEM", labelBn: "৯–১২ বছর · স্টেম", age: "9-12", featured: false },
];

export function StitchHero({ settings }: StitchHeroProps) {
  const { language } = useLanguage();
  const isBn = language === "bn";

  const heroBadge = isBn
    ? "অভিভাবক-সমর্থিত · নিরাপদ ও আসল ব্র্যান্ড"
    : settings?.heroBadge || "Parent-Approved · Safe & Genuine Brands";

  const heroTitle = isBn
    ? "শিশুর প্রিয় খেলা, অভিভাবকের নিশ্চিন্ত নিরাপত্তা।"
    : settings?.heroTitle || "Playtime kids love, safety parents trust.";

  const heroSubtitle = isBn
    ? "আসল লেগো সেট, হট হুইলস ট্র্যাক, মন্টেসরি কাঠের ব্লক ও নরম প্লাশ খেলনা—বয়স অনুযায়ী বাছাইকৃত, ঢাকা ও সারা বাংলাদেশে দ্রুত ডেলিভারি সহ।"
    : settings?.heroSubtitle ||
      "Discover authentic LEGO sets, Hot Wheels tracks, Montessori wooden blocks, and plush companions—curated by age with fast delivery across Dhaka and Bangladesh.";

  const primaryCta = isBn
    ? "সব খেলনা দেখুন"
    : settings?.heroPrimaryCta || "Explore all toys";

  const secondaryCta = isBn
    ? "অভিভাবকদের সেরা বাছাই"
    : settings?.heroSecondaryCta || "Parent safety picks";

  const showAgePills = settings?.heroShowAgePills !== false;
  const heroImageSrc = settings?.heroImage || "/images/stitch/hero-toys.jpg";

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-8 sm:pb-12 kb-animate">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] rounded-2xl p-5 sm:p-8 lg:p-10 shadow-xs">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 flex flex-col items-start gap-4">
          <span
            role="status"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-3 py-1.5 text-xs font-semibold"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{heroBadge}</span>
          </span>

          <h1 className="font-display text-[30px] leading-[36px] sm:text-[40px] sm:leading-[48px] lg:text-[44px] lg:leading-[52px] font-bold tracking-tight text-[var(--text-primary)] text-balance">
            {heroTitle}
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-prose text-pretty leading-relaxed">
            {heroSubtitle}
          </p>

          {/* Quick Shop by Age Pills right above the fold */}
          {showAgePills && (
            <div className="flex flex-col gap-2 w-full pt-1">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {isBn ? "আপনার সন্তানের বয়স অনুযায়ী বাছাই করুন:" : "Jump straight to your child's age:"}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {QUICK_AGE_LINKS.map((pill) => (
                  <Link
                    key={pill.age}
                    href={`/c/all?age=${pill.age}`}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-[120ms] ${
                      pill.featured
                        ? "bg-[var(--primary)] text-[var(--on-primary)] hover:bg-[var(--primary-container)]"
                        : "bg-[var(--surface-container-low)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)] hover:bg-[var(--surface-variant)]"
                    }`}
                  >
                    {isBn ? pill.labelBn : pill.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2 w-full sm:w-auto">
            <Link
              href="/c/all"
              className="inline-flex items-center justify-center gap-2 h-11 sm:h-10 rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-6 text-sm font-semibold transition-colors duration-[120ms] hover:bg-[var(--primary-container)] w-full sm:w-auto"
            >
              <span>{primaryCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href="#parent-picks"
              className="inline-flex items-center justify-center gap-2 h-10 rounded-full bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] px-4 text-sm font-semibold transition-colors duration-[120ms] hover:bg-[var(--surface-container-low)] w-full sm:w-auto"
            >
              <span>{secondaryCta}</span>
            </a>
          </div>
        </div>

        {/* Right Hero Showcase Photo */}
        <div className="lg:col-span-6">
          <div className="relative rounded-xl overflow-hidden bg-[var(--surface-container-low)] border border-[var(--outline-variant)] aspect-[16/10] sm:h-80 lg:h-96 lg:aspect-auto w-full">
            <Image
              src={heroImageSrc}
              alt="Colorful building blocks, wooden spinning top, die-cast race car, and plush bear"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
