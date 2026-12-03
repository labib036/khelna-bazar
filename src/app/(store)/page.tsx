import Link from "next/link";
import { getProducts } from "@/server/services/product-service";
import { getPublicStoreSettings } from "@/server/services/settings-service";
import { StitchHero } from "@/components/store/stitch-hero";
import { StitchGiftWizard } from "@/components/store/stitch-gift-wizard";
import { HomeProductsSection } from "@/components/store/home-products-section";
import {
  ShieldCheck,
  Truck,
  Wallet,
  Baby,
  Puzzle,
  Car,
  Bot,
  ChevronRight,
} from "lucide-react";

export const revalidate = 300; // ISR cache 5 minutes

const AGE_STAGE_CARDS = [
  {
    age: "1-2",
    tag: "Large parts",
    title: "Ages 1–2 Years",
    desc: "Soft plushies, stacking rings, and sensory rattles.",
    icon: Baby,
    iconBg: "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]",
    tagColor: "text-[var(--secondary)]",
  },
  {
    age: "3-5",
    tag: "Most popular",
    title: "Ages 3–5 Years",
    desc: "Montessori wooden blocks, pretend play, and DUPLO.",
    icon: Puzzle,
    iconBg: "bg-[var(--surface-variant)] text-[var(--primary)]",
    tagColor: "text-[var(--primary)]",
  },
  {
    age: "6-8",
    tag: "Active play",
    title: "Ages 6–8 Years",
    desc: "Hot Wheels stunt tracks, LEGO Classic, and board games.",
    icon: Car,
    iconBg: "bg-[var(--accent)] text-[var(--on-accent)]",
    tagColor: "text-[var(--tertiary)]",
  },
  {
    age: "9-12",
    tag: "Skill builder",
    title: "Ages 9–12 Years",
    desc: "Solar STEM robotics, logic puzzles, and model kits.",
    icon: Bot,
    iconBg: "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]",
    tagColor: "text-[var(--secondary)]",
  },
];

export default async function HomePage() {
  const [featuredData, dealsData, settings] = await Promise.all([
    getProducts({ limit: 12, sort: "bestselling" }),
    getProducts({ isDeal: true, limit: 4 }),
    getPublicStoreSettings(),
  ]);

  const featuredProducts = featuredData.products;
  const dealProducts = dealsData.products;

  return (
    <div className="bg-[var(--surface)] pb-12">
      {/* 1. Editorial Split Hero Showcase (CMS-Backed) */}
      <StitchHero settings={settings} />

      {/* 2. Shop by Age & Stage (4 Editorial Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-2xl sm:text-[34px] sm:leading-[40px] font-bold text-[var(--text-primary)] tracking-tight">
              Shop by age &amp; stage
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Matched to motor skills, curiosity, and choke-safe sizing
            </p>
          </div>
          <Link
            href="/c/all"
            className="text-sm font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1"
          >
            <span>View full catalog</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch">
          {AGE_STAGE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.age}
                href={`/c/all?age=${card.age}`}
                className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-4 sm:p-6 flex flex-col justify-between gap-4 transition-colors duration-[120ms] hover:border-[var(--primary)] hover:bg-[var(--surface-container-low)] h-full"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full ${card.iconBg}`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className={`text-xs font-semibold ${card.tagColor}`}>
                    {card.tag}
                  </span>
                </div>
                <div>
                  <h3 className="font-headline font-semibold text-base sm:text-xl text-[var(--text-primary)]">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-snug">
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Trending Toys Grid with Interactive Age Filter Pills */}
      <section id="parent-picks" className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <HomeProductsSection
          initialProducts={featuredProducts}
          filterType="featured"
          limit={6}
          showAgeTabs
          heading="Trending toys in Dhaka"
          subheading="Kid favorites with clear age & material safety labels for parents"
        />
      </section>

      {/* 4. Deals Strip (Shown automatically when active deal products exist) */}
      {dealProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
          <div className="rounded-2xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] p-5 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-[var(--accent)] text-[var(--on-accent)] px-3 py-1 text-xs font-semibold mb-2">
                  Special Offers
                </span>
                <h2 className="font-headline text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  Featured deals &amp; bundles
                </h2>
              </div>
              <Link
                href="/deals"
                className="text-sm font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1"
              >
                <span>View all deals</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <HomeProductsSection initialProducts={dealProducts} filterType="deals" limit={4} />
          </div>
        </section>
      )}

      {/* 5. Quick Gift Finder Wizard */}
      <StitchGiftWizard />

      {/* 6. Parent Safety & Bangladesh Delivery Promise */}
      <section id="safety-promise" className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <article className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-6 flex flex-col gap-2 shadow-xs h-full">
            <header className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[var(--secondary)] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Lead-free &amp; age-safe
              </h3>
            </header>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Every toy is screened for smooth edges, non-toxic finishes, and clear choking-hazard age labels. Check your toy at delivery before accepting.
            </p>
          </article>

          <article className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-6 flex flex-col gap-2 shadow-xs h-full">
            <header className="flex items-center gap-2.5">
              <Truck className="w-5 h-5 text-[var(--primary)] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Dhaka same-day dispatch
              </h3>
            </header>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Order before 2 PM for same-day delivery in Dhaka Metro, and reliable 48–72 hour delivery across all 64 districts of Bangladesh.
            </p>
          </article>

          <article className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-6 flex flex-col gap-2 shadow-xs h-full">
            <header className="flex items-center gap-2.5">
              <Wallet className="w-5 h-5 text-[var(--tertiary)] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                bKash, Nagad &amp; COD
              </h3>
            </header>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Pay conveniently at your doorstep with Cash on Delivery or instant mobile checkout via bKash and Nagad. Defectives reported at delivery are refunded.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
