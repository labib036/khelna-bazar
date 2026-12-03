"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import type { ToyProduct } from "@/types/store";
import { ProductCard } from "@/components/store/product-card";
import { STITCH_AGE_BRACKETS, matchesAgeBracket } from "@/lib/age-filters";
import { useMounted } from "@/lib/use-mounted";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { NoResultsIllustration } from "@/components/ui/illustrations";
import {
  SlidersHorizontal,
  X,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

interface ProductListingProps {
  initialProducts: ToyProduct[];
  title: string;
  description?: string;
  categorySlug?: string;
}

const PRICE_PRESETS = [
  { label: "All prices", labelBn: "সকল মূল্য", min: undefined, max: undefined },
  { label: "Under ৳1,500", labelBn: "১,৫০০ টাকার নিচে", min: 0, max: 1500 },
  { label: "৳1,500 – ৳3,500", labelBn: "১,৫০০ – ৩,৫০০ টাকা", min: 1500, max: 3500 },
  { label: "Above ৳3,500", labelBn: "৩,৫০০ টাকার উপরে", min: 3500, max: undefined },
];

function ProductListingContent({
  initialProducts,
  title,
  description,
}: ProductListingProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const mounted = useMounted();
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [selectedAge, setSelectedAge] = useState<string | null>(searchParams.get("age"));
  const [selectedPricePreset, setSelectedPricePreset] = useState<number>(() => {
    const minP = Number(searchParams.get("minPrice") || "");
    const maxP = Number(searchParams.get("maxPrice") || "");
    if (!Number.isNaN(minP) && minP >= 3500) return 3;
    if (!Number.isNaN(minP) && minP >= 1500 && !Number.isNaN(maxP) && maxP <= 3500) return 2;
    if (!Number.isNaN(maxP) && maxP > 0 && maxP <= 1500) return 1;
    return 0;
  });
  const [selectedBrand, setSelectedBrand] = useState<string | null>(searchParams.get("brand"));
  const [nonToxicOnly, setNonToxicOnly] = useState<boolean>(true);
  const [noSmallParts, setNoSmallParts] = useState<boolean>(searchParams.get("safe") === "1");
  const [screenFreeOnly, setScreenFreeOnly] = useState<boolean>(searchParams.get("screenFree") === "1");
  const [inStockOnly, setInStockOnly] = useState<boolean>(searchParams.get("inStock") === "1");
  const [sortBy, setSortBy] = useState<string>(searchParams.get("sort") || "bestselling");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const baseProducts = useMemo(() => initialProducts, [initialProducts]);

  // Keep URL query params synced with active filters
  useEffect(() => {
    if (!mounted) return;
    const params = new URLSearchParams();
    if (selectedAge) params.set("age", selectedAge);

    const preset = PRICE_PRESETS[selectedPricePreset];
    if (preset.min !== undefined) params.set("minPrice", preset.min.toString());
    if (preset.max !== undefined) params.set("maxPrice", preset.max.toString());

    if (selectedBrand) params.set("brand", selectedBrand);
    if (noSmallParts) params.set("safe", "1");
    if (screenFreeOnly) params.set("screenFree", "1");
    if (inStockOnly) params.set("inStock", "1");
    if (sortBy !== "bestselling") params.set("sort", sortBy);

    const query = searchParams.get("q");
    if (query) params.set("q", query);

    const queryString = params.toString();
    const newUrl = queryString ? `${pathname}?${queryString}` : pathname;
    router.replace(newUrl, { scroll: false });
  }, [
    selectedAge,
    selectedPricePreset,
    selectedBrand,
    noSmallParts,
    screenFreeOnly,
    inStockOnly,
    sortBy,
    pathname,
    router,
    mounted,
    searchParams,
  ]);

  const availableBrands = useMemo(() => {
    const brandsSet = new Set<string>();
    baseProducts.forEach((p) => {
      if (p.brand) brandsSet.add(p.brand);
    });
    return Array.from(brandsSet);
  }, [baseProducts]);

  const filteredProducts = useMemo(() => {
    return baseProducts
      .filter((p) => {
        if (!matchesAgeBracket(p.minAgeMonths, p.maxAgeMonths, selectedAge)) {
          return false;
        }

        const preset = PRICE_PRESETS[selectedPricePreset];
        if (preset.min !== undefined && p.basePrice < preset.min) return false;
        if (preset.max !== undefined && p.basePrice > preset.max) return false;

        if (selectedBrand && p.brand !== selectedBrand) return false;
        if (noSmallParts && p.chokingHazard) return false;
        if (screenFreeOnly && p.batteryInfo && /screen|tablet|lcd/i.test(p.batteryInfo)) return false;
        if (inStockOnly && p.stock <= 0) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.basePrice - b.basePrice;
        if (sortBy === "price-desc") return b.basePrice - a.basePrice;
        if (sortBy === "rating") return b.ratingAvg - a.ratingAvg;
        return (b.soldCount || 0) - (a.soldCount || 0);
      });
  }, [
    baseProducts,
    selectedAge,
    selectedPricePreset,
    selectedBrand,
    noSmallParts,
    screenFreeOnly,
    inStockOnly,
    sortBy,
  ]);

  const clearAllFilters = () => {
    setSelectedAge(null);
    setSelectedPricePreset(0);
    setSelectedBrand(null);
    setNonToxicOnly(true);
    setNoSmallParts(false);
    setScreenFreeOnly(false);
    setInStockOnly(false);
    setSortBy("bestselling");
    router.replace(pathname, { scroll: false });
  };

  const hasCustomFilters =
    Boolean(selectedAge) ||
    selectedPricePreset !== 0 ||
    Boolean(selectedBrand) ||
    noSmallParts ||
    screenFreeOnly ||
    inStockOnly ||
    sortBy !== "bestselling";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 kb-animate">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-3">
        <Link href="/" className="hover:text-[var(--primary)] transition-colors">
          {isBn ? "হোম" : "Home"}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/c/all" className="hover:text-[var(--primary)] transition-colors">
          {isBn ? "খেলনা ক্যাটালগ" : "Catalog"}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[var(--text-primary)] truncate max-w-xs">{title}</span>
      </nav>

      {/* Top Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-[34px] sm:leading-[40px] font-bold text-[var(--text-primary)] tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
            {description ||
              (isBn
                ? "আপনার সন্তানের বয়স, শেখার আগ্রহ বা বাজেট অনুযায়ী নিরাপদ খেলনা বাছাই করুন"
                : "Filter by your child's age, learning goal, or budget in BDT")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
            {isBn
              ? `${filteredProducts.length}টি যাচাইকৃত খেলনা`
              : `Showing ${filteredProducts.length} verified toy${filteredProducts.length === 1 ? "" : "s"}`}
          </span>
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>{isBn ? "ফিল্টার" : "Filters"}</span>
          </button>
        </div>
      </div>

      {/* Mobile Quick Age Filter Pills + Safety Bar (Matches mobile Stitch screen) */}
      <div className="lg:hidden flex flex-col gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedAge(null)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              !selectedAge
                ? "bg-[var(--primary)] text-[var(--on-primary)]"
                : "bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)]"
            }`}
          >
            {isBn ? "সব বয়স" : "All ages"}
          </button>
          {STITCH_AGE_BRACKETS.map((age) => (
            <button
              key={age.value}
              type="button"
              onClick={() => setSelectedAge(selectedAge === age.value ? null : age.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedAge === age.value
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : "bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)]"
              }`}
            >
              {isBn ? age.labelBn : age.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] rounded-xl px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--secondary)]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{isBn ? "নন-টক্সিক যাচাইকৃত" : "Non-toxic verified"}</span>
          </span>
          <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
            {filteredProducts.length} {isBn ? "টি খেলনা" : "toys"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex lg:col-span-3 rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-5 flex-col gap-5 sticky top-24">
          {/* Child's Age Chips */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                {isBn ? "শিশুর বয়স" : "Child's Age"}
              </h2>
              {hasCustomFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  {isBn ? "রিসেট" : "Reset"}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={!selectedAge}
                onClick={() => setSelectedAge(null)}
                className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  !selectedAge
                    ? "bg-[var(--primary)] text-[var(--on-primary)] border border-[var(--primary)]"
                    : "bg-[var(--surface-container-low)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)]"
                }`}
              >
                {isBn ? "সব বয়স" : "All ages"}
              </button>
              {STITCH_AGE_BRACKETS.map((age) => {
                const active = selectedAge === age.value;
                return (
                  <button
                    key={age.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedAge(active ? null : age.value)}
                    className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--primary)] text-[var(--on-primary)] border border-[var(--primary)]"
                        : "bg-[var(--surface-container-low)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)]"
                    }`}
                  >
                    {isBn ? age.labelBn : age.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Parent Safety Checkboxes */}
          <div className="pt-4 border-t border-[var(--surface-container)]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2.5">
              {isBn ? "অভিভাবকের নিরাপত্তা" : "Parent Safety"}
            </h2>
            <div className="flex flex-col gap-2.5 text-sm text-[var(--text-primary)]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={nonToxicOnly}
                  onChange={(e) => setNonToxicOnly(e.target.checked)}
                  className="rounded text-[var(--secondary)] focus:ring-[var(--secondary)]"
                />
                <span>{isBn ? "নন-টক্সিক ও BPA-মুক্ত" : "Non-toxic & BPA-free"}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noSmallParts}
                  onChange={(e) => setNoSmallParts(e.target.checked)}
                  className="rounded text-[var(--secondary)] focus:ring-[var(--secondary)]"
                />
                <span>{isBn ? "ছোট খোলা অংশ নেই" : "No small detachable parts"}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={screenFreeOnly}
                  onChange={(e) => setScreenFreeOnly(e.target.checked)}
                  className="rounded text-[var(--secondary)] focus:ring-[var(--secondary)]"
                />
                <span>{isBn ? "স্ক্রিন-ফ্রি খেলা" : "Screen-free play"}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-[var(--secondary)] focus:ring-[var(--secondary)]"
                />
                <span>{isBn ? "স্টকে আছে" : "In stock & ready"}</span>
              </label>
            </div>
          </div>

          {/* Price Range (BDT) */}
          <div className="pt-4 border-t border-[var(--surface-container)]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2.5">
              {isBn ? "মূল্য সীমা (BDT)" : "Price Range (BDT)"}
            </h2>
            <div className="flex flex-col gap-2.5 text-sm text-[var(--text-primary)]">
              {PRICE_PRESETS.map((preset, idx) => (
                <label key={preset.label} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="catalog-price"
                    checked={selectedPricePreset === idx}
                    onChange={() => setSelectedPricePreset(idx)}
                    className="text-[var(--primary)] focus:ring-[var(--primary)]"
                  />
                  <span>{isBn ? preset.labelBn : preset.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Brand Filter (when available) */}
          {availableBrands.length > 0 && (
            <div className="pt-4 border-t border-[var(--surface-container)]">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2.5">
                {isBn ? "ব্র্যান্ড" : "Brand"}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {availableBrands.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setSelectedBrand(selectedBrand === b ? null : b)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedBrand === b
                        ? "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
                        : "bg-[var(--surface-container-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Product Grid Area */}
        <section className="lg:col-span-9 flex flex-col gap-4">
          {/* Active Filter Chips Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] rounded-xl px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {isBn ? "সক্রিয়:" : "Active:"}
              </span>
              {nonToxicOnly && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-3 py-1 text-xs font-semibold">
                  <span>{isBn ? "নন-টক্সিক ও BPA-মুক্ত" : "Non-toxic & BPA-free"}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-3 py-1 text-xs font-semibold">
                <span>{isBn ? "ঢাকা একই দিনে ডেলিভারি" : "Dhaka Same-Day"}</span>
              </span>
              {selectedAge && (
                <button
                  type="button"
                  onClick={() => setSelectedAge(null)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-variant)] text-[var(--primary)] px-3 py-1 text-xs font-semibold cursor-pointer"
                >
                  <span>Age {selectedAge}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedPricePreset !== 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedPricePreset(0)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] text-[var(--on-accent)] px-3 py-1 text-xs font-semibold cursor-pointer"
                >
                  <span>{PRICE_PRESETS[selectedPricePreset].label}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {noSmallParts && (
                <button
                  type="button"
                  onClick={() => setNoSmallParts(false)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-3 py-1 text-xs font-semibold cursor-pointer"
                >
                  <span>Choke-Safe</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedBrand && (
                <button
                  type="button"
                  onClick={() => setSelectedBrand(null)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-variant)] text-[var(--primary)] px-3 py-1 text-xs font-semibold cursor-pointer"
                >
                  <span>{selectedBrand}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
              <label htmlFor="catalog-sort" className="hidden sm:inline">
                {isBn ? "সাজানো:" : "Sorted by:"}
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-full bg-[var(--surface-container-low)] border border-[var(--outline-variant)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
              >
                <option value="bestselling">{isBn ? "জনপ্রিয় বাছাই" : "Parent Favorites"}</option>
                <option value="price-asc">{isBn ? "দাম: কম থেকে বেশি" : "Price: Low to High"}</option>
                <option value="price-desc">{isBn ? "দাম: বেশি থেকে কম" : "Price: High to Low"}</option>
                <option value="rating">{isBn ? "সেরা রেটিং" : "Top Rated"}</option>
              </select>
            </div>
          </div>

          {/* Grid */}
          {filteredProducts.length === 0 ? (
            <EmptyState
              illustration={<NoResultsIllustration className="w-36 h-36" />}
              title={isBn ? "কোনো খেলনা পাওয়া যায়নি" : "No Matching Toys Found"}
              description={
                isBn
                  ? "আপনার নির্বাচিত ফিল্টার অনুযায়ী কোনো খেলনা পাওয়া যায়নি।"
                  : "We couldn't find toys matching all active filters. Reset filters to see all available toys."
              }
              action={
                <Button onClick={clearAllFilters} variant="primary" size="md">
                  {isBn ? "সব ফিল্টার মুছুন" : "Clear All Filters"}
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 items-stretch">
              {filteredProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} priority={idx < 3} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Filters Drawer */}
      <Drawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        title={isBn ? "খেলনা ফিল্টার করুন" : "Filter Toys"}
        position="bottom"
      >
        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-primary)] block">
              {isBn ? "অভিভাবকের নিরাপত্তা" : "Parent Safety"}
            </span>
            <label className="flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={noSmallParts}
                onChange={(e) => setNoSmallParts(e.target.checked)}
                className="rounded text-[var(--secondary)]"
              />
              <span>{isBn ? "ছোট খোলা অংশ নেই" : "No small detachable parts"}</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded text-[var(--secondary)]"
              />
              <span>{isBn ? "কেবল স্টকে আছে" : "In Stock Only"}</span>
            </label>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--text-primary)] block">
              {isBn ? "মূল্য সীমা (BDT)" : "Price Range (BDT)"}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {PRICE_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSelectedPricePreset(idx)}
                  className={`p-2.5 rounded-full text-xs font-semibold border cursor-pointer ${
                    selectedPricePreset === idx
                      ? "bg-[var(--primary)] text-[var(--on-primary)] border-[var(--primary)]"
                      : "bg-[var(--surface-container-low)] border-[var(--outline-variant)] text-[var(--text-primary)]"
                  }`}
                >
                  {isBn ? preset.labelBn : preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--surface-container)] flex gap-3">
            <Button
              type="button"
              onClick={() => {
                clearAllFilters();
                setIsMobileFilterOpen(false);
              }}
              variant="outline"
              className="flex-1 text-xs"
            >
              {isBn ? "রিসেট" : "Reset"}
            </Button>
            <Button
              type="button"
              onClick={() => setIsMobileFilterOpen(false)}
              variant="primary"
              className="flex-1 text-xs"
            >
              {isBn ? "ফিল্টার প্রয়োগ" : "Apply Filters"}
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}

export function ProductListing(props: ProductListingProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-xs text-[var(--text-muted)]">
          Loading toy catalog...
        </div>
      }
    >
      <ProductListingContent {...props} />
    </Suspense>
  );
}
