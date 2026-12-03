"use client";

import { useState, useMemo } from "react";
import type { ToyProduct } from "@/types/store";
import { ProductCard } from "@/components/store/product-card";
import { STITCH_AGE_BRACKETS, matchesAgeBracket } from "@/lib/age-filters";
import { useLanguage } from "@/lib/i18n";

interface HomeProductsSectionProps {
  initialProducts: ToyProduct[];
  filterType?: "featured" | "deals";
  limit?: number;
  showAgeTabs?: boolean;
  heading?: string;
  subheading?: string;
}

export function HomeProductsSection({
  initialProducts,
  filterType = "featured",
  limit = 6,
  showAgeTabs = false,
  heading,
  subheading,
}: HomeProductsSectionProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const [selectedAge, setSelectedAge] = useState<string>("all");

  const baseList = useMemo(() => {
    if (filterType === "deals") {
      const deals = initialProducts.filter(
        (p) => p.isDeal || (p.comparePrice && p.comparePrice > p.basePrice)
      );
      return deals.length > 0 ? deals : initialProducts.slice(0, 4);
    }
    const featured = initialProducts.filter((p) => p.isFeatured);
    return featured.length > 0 ? featured : initialProducts;
  }, [initialProducts, filterType]);

  const displayed = useMemo(() => {
    const filtered =
      selectedAge === "all"
        ? baseList
        : baseList.filter((p) => matchesAgeBracket(p.minAgeMonths, p.maxAgeMonths, selectedAge));
    return filtered.slice(0, limit);
  }, [baseList, selectedAge, limit]);

  return (
    <div className="flex flex-col gap-6">
      {(heading || showAgeTabs) && (
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          {heading && (
            <div>
              <h2 className="font-headline text-2xl sm:text-[34px] sm:leading-[40px] font-bold text-[var(--text-primary)] tracking-tight">
                {heading}
              </h2>
              {subheading && (
                <p className="text-sm text-[var(--text-muted)] mt-1">{subheading}</p>
              )}
            </div>
          )}

          {showAgeTabs && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter trending toys by age">
              <button
                type="button"
                onClick={() => setSelectedAge("all")}
                aria-pressed={selectedAge === "all"}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-[120ms] cursor-pointer ${
                  selectedAge === "all"
                    ? "bg-[var(--primary)] text-[var(--on-primary)]"
                    : "bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)]"
                }`}
              >
                {isBn ? "সব খেলনা" : "All toys"}
              </button>
              {STITCH_AGE_BRACKETS.map((bracket) => (
                <button
                  key={bracket.value}
                  type="button"
                  onClick={() => setSelectedAge(bracket.value)}
                  aria-pressed={selectedAge === bracket.value}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-[120ms] cursor-pointer ${
                    selectedAge === bracket.value
                      ? "bg-[var(--primary)] text-[var(--on-primary)]"
                      : "bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)]"
                  }`}
                >
                  {isBn ? bracket.labelBn : bracket.shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {displayed.length === 0 ? (
        <div className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-8 text-center space-y-3">
          <p className="text-sm text-[var(--text-muted)]">
            {isBn
              ? "এই বয়সের জন্য এখন কোনো খেলনা নির্বাচিত তালিকায় নেই।"
              : "No trending toys match this age stage right now."}
          </p>
          <button
            type="button"
            onClick={() => setSelectedAge("all")}
            className="inline-flex items-center justify-center rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            {isBn ? "সব খেলনা দেখুন" : "Show all toys"}
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-2 ${
            filterType === "deals" ? "md:grid-cols-4" : "lg:grid-cols-3"
          } gap-3 sm:gap-6 items-stretch`}
        >
          {displayed.map((p, idx) => (
            <ProductCard key={p.id} product={p} priority={idx < 2} />
          ))}
        </div>
      )}
    </div>
  );
}
