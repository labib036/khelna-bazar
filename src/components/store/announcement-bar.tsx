"use client";

import Link from "next/link";
import { ShieldCheck, Package } from "lucide-react";
import { useLanguage, LanguageToggle } from "@/lib/i18n";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { PublicStoreSettings } from "@/types/store";

interface AnnouncementBarProps {
  settings?: PublicStoreSettings | null;
}

export function AnnouncementBar({ settings }: AnnouncementBarProps) {
  const { locale, t } = useLanguage();
  const isBn = locale === "bn";

  if (settings && settings.announcementActive === false) {
    return null;
  }

  return (
    <aside
      aria-label="Safety and Delivery Trust Strip"
      className="w-full bg-[var(--secondary)] text-[var(--on-secondary)] py-2 px-4 sm:px-6 border-b border-[var(--secondary-hover)]/30"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        {/* Left Safety Assurance */}
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {isBn
              ? "১০০% নিরাপদ, নন-টক্সিক ও বয়স-যাচাইকৃত খেলনা"
              : settings?.announcementText && settings.announcementText.includes("Non-Toxic")
              ? "100% Non-Toxic & Age-Checked Toys"
              : settings?.announcementText || "100% Non-Toxic & Age-Checked Toys"}
          </span>
        </div>

        {/* Right Delivery & Utility Controls */}
        <div className="flex items-center gap-3 sm:gap-5">
          <span className="hidden md:inline">
            {isBn ? "ঢাকায় একই দিনে ডেলিভারি" : "Same-Day Delivery in Dhaka"}
          </span>
          <span className="hidden sm:inline opacity-90">
            {isBn
              ? "বিকাশ · নগদ · ক্যাশ অন ডেলিভারি"
              : "bKash · Nagad · Cash on Delivery"}
          </span>

          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[var(--on-secondary)]/25">
            <Link
              href="/track-order"
              className="inline-flex items-center gap-1 text-[var(--on-secondary)] opacity-90 hover:opacity-100 hover:underline whitespace-nowrap"
            >
              <Package className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("nav.trackOrder")}</span>
            </Link>
            <LanguageToggle className="bg-[var(--surface-container-lowest)] border-[var(--outline-variant)] [&_button]:text-[11px]" />
            <ThemeToggle className="bg-[var(--surface-container-lowest)] border-[var(--outline-variant)]" />
          </div>
        </div>
      </div>
    </aside>
  );
}
