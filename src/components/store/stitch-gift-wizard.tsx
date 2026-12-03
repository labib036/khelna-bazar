"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gift, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export function StitchGiftWizard() {
  const router = useRouter();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const [selectedAge, setSelectedAge] = useState("3-5");
  const [selectedBudget, setSelectedBudget] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const ageBands = [
    { label: isBn ? "১–২ বছর" : "Ages 1–2", value: "1-2" },
    { label: isBn ? "৩–৫ বছর" : "Ages 3–5", value: "3-5" },
    { label: isBn ? "৬–৮ বছর" : "Ages 6–8", value: "6-8" },
    { label: isBn ? "৯–১২ বছর" : "Ages 9–12", value: "9-12" },
  ];

  const budgetOptions = [
    { label: isBn ? "সকল বাজেট" : "All Budgets", value: "all" },
    { label: isBn ? "৳১,৫০০ এর নিচে" : "Under ৳1,500", value: "under-1500" },
    { label: isBn ? "৳১,৫০০ – ৳৩,৫০০" : "৳1,500 – ৳3,500", value: "1500-3500" },
    { label: isBn ? "৳৩,৫০০+" : "Above ৳3,500", value: "above-3500" },
  ];

  const categoryOptions = [
    { label: isBn ? "সকল খেলনা" : "All Categories", value: "all" },
    { label: isBn ? "স্টেম ও রোবোটিক্স" : "STEM & Robotics", value: "stem-robotics" },
    { label: isBn ? "বিল্ডিং ব্লক" : "Building Blocks", value: "building-blocks" },
    { label: isBn ? "রিমোট কার" : "RC & Diecast", value: "rc-vehicles" },
    { label: isBn ? "অ্যাকশন ফিগার ও পুতুল" : "Figures & Dolls", value: "action-figures-dolls" },
    { label: isBn ? "মন্টেসরি ও বেবি" : "Toddler & Montessori", value: "baby-toddler" },
  ];

  const handleFindToys = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedAge) params.set("age", selectedAge);

    if (selectedBudget === "under-1500") {
      params.set("maxPrice", "1500");
    } else if (selectedBudget === "1500-3500") {
      params.set("minPrice", "1500");
      params.set("maxPrice", "3500");
    } else if (selectedBudget === "above-3500") {
      params.set("minPrice", "3500");
    }

    const path =
      selectedCategory && selectedCategory !== "all"
        ? `/c/${encodeURIComponent(selectedCategory)}`
        : "/c/all";
    router.push(`${path}?${params.toString()}`);
  };

  return (
    <section id="gift-wizard-banner" className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
      <div className="rounded-2xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-6 sm:p-8 lg:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Header Column */}
        <div className="lg:col-span-5 space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-3 py-1 text-xs font-semibold">
            <Gift className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isBn ? "সহজ গিফট ফাইন্ডার" : "Quick Gift Finder"}</span>
          </div>

          <h2 className="font-headline text-2xl sm:text-[34px] sm:leading-[40px] font-bold text-[var(--text-primary)] tracking-tight">
            {isBn ? "বয়স ও বাজেট অনুযায়ী সঠিক খেলনা খুঁজে নিন" : "Match the right toy in 3 quick taps"}
          </h2>

          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-md">
            {isBn
              ? "শিশুর বয়স ও আপনার পছন্দের ধরন বাছাই করুন। ঢাকা ও সারা দেশে ক্যাশ অন ডেলিভারি ও দেখে নেওয়ার সুবিধা সহ।"
              : "Pick your child's age group, target budget, and interest—screened for non-toxic quality with Dhaka same-day dispatch."}
          </p>
        </div>

        {/* Form Column */}
        <form
          onSubmit={handleFindToys}
          className="lg:col-span-7 bg-[var(--surface-container-low)] p-5 sm:p-6 rounded-xl border border-[var(--outline-variant)] space-y-5"
        >
          {/* Step 1: Age */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              {isBn ? "১. শিশুর বয়স" : "1. Child's Age Stage"}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ageBands.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setSelectedAge(item.value)}
                  className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors duration-[120ms] cursor-pointer ${
                    selectedAge === item.value
                      ? "bg-[var(--primary)] text-[var(--on-primary)]"
                      : "bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Budget */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              {isBn ? "২. বাজেট (৳)" : "2. Budget in BDT (৳)"}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {budgetOptions.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setSelectedBudget(item.value)}
                  className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors duration-[120ms] cursor-pointer ${
                    selectedBudget === item.value
                      ? "bg-[var(--secondary-container)] text-[var(--on-secondary-container)] border border-[var(--secondary)]/30"
                      : "bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)]"
                  }`}
                >
                  <span className="truncate block">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Category */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              {isBn ? "৩. পছন্দের ধরন" : "3. Play Interest"}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categoryOptions.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setSelectedCategory(item.value)}
                  className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors duration-[120ms] cursor-pointer ${
                    selectedCategory === item.value
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)]"
                  }`}
                >
                  <span className="truncate block">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-full bg-[var(--primary)] text-[var(--on-primary)] hover:bg-[var(--primary-container)] text-sm font-semibold transition-colors duration-[120ms] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isBn ? "খেলনা দেখুন" : "Find Matched Toys"}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  );
}
