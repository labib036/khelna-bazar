"use client";

import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { Globe, Camera, PlayCircle, MessageSquare } from "lucide-react";
import type { PublicStoreSettings } from "@/types/store";
import { useLanguage } from "@/lib/i18n";

interface FooterProps {
  settings?: PublicStoreSettings | null;
}

export function Footer({ settings }: FooterProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const footerBio =
    settings?.footerBio ||
    "Bangladesh's parent-trusted online toy store—delivering safe, non-toxic, and age-appropriate toys to families across all 64 districts.";
  const dhakaHubName = settings?.dhakaHubName || "BD · Dhaka Hub";
  const dhakaHubAddress = settings?.dhakaHubAddress || "House 14, Road 6, Dhanmondi, Dhaka 1205";
  const dhakaHubPhone = settings?.dhakaHubPhone || settings?.hotline || "+880 1712-039707";
  const chattogramHubName = settings?.chattogramHubName || "BD · Chattogram Hub";
  const chattogramHubAddress =
    settings?.chattogramHubAddress || "42 Nasirabad Housing Society, Chattogram 4209";
  const chattogramHubEmail = settings?.chattogramHubEmail || "support@khelnabazar.com.bd";

  const whatsappDigits = (siteConfig.contact.whatsapp || "01712039707").replace(/[^0-9]/g, "");

  return (
    <footer className="bg-[#101413] text-[#DFE3E1] border-t border-[#5B4041] py-12 px-4 sm:px-6 kb-animate kb-delay-2">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Brand & Socials */}
        <div className="md:col-span-4 flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-2.5 w-fit">
            <Image
              src="/images/khelna-bazar-logo.png"
              alt="KhelnaBazar logo"
              width={36}
              height={36}
              className="w-9 h-9 rounded-md object-cover border border-[#5B4041] bg-white"
            />
            <span className="font-heading font-semibold text-xl text-[#DFE3E1]">
              KhelnaBazar.com.bd
            </span>
          </Link>
          <p className="text-sm text-[#E3BDBF] max-w-prose leading-relaxed">
            {isBn
              ? "বাংলাদেশের অভিভাবকদের বিশ্বস্ত অনলাইন খেলনার দোকান—সারা দেশের ৬৪ জেলায় নিরাপদ ও বয়স-উপযোগী খেলনা পৌঁছে দিচ্ছি।"
              : footerBio}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <Link
              href={settings?.facebookUrl || "/c/all"}
              aria-label="Facebook"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-[#181D1C] border border-[#5B4041] text-[#DFE3E1] hover:border-[#FFB2B7] transition-colors duration-[120ms]"
            >
              <Globe className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href={settings?.instagramUrl || "/new-arrivals"}
              aria-label="Instagram"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-[#181D1C] border border-[#5B4041] text-[#DFE3E1] hover:border-[#FFB2B7] transition-colors duration-[120ms]"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href={settings?.youtubeUrl || "/gift-finder"}
              aria-label="YouTube"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-[#181D1C] border border-[#5B4041] text-[#DFE3E1] hover:border-[#FFB2B7] transition-colors duration-[120ms]"
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={`https://wa.me/88${whatsappDigits}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-[#181D1C] border border-[#5B4041] text-[#DFE3E1] hover:border-[#FFB2B7] transition-colors duration-[120ms]"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Shop Column */}
        <div className="md:col-span-2 flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DFE3E1]">
            {isBn ? "শপ" : "Shop"}
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-[#E3BDBF]">
            <li>
              <Link href="/c/all" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "সব খেলনা" : "All Toys"}
              </Link>
            </li>
            <li>
              <Link href="/c/all?age=1-2" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "১–২ বছর" : "Ages 1–2"}
              </Link>
            </li>
            <li>
              <Link href="/c/all?age=3-5" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "৩–৫ বছর" : "Ages 3–5"}
              </Link>
            </li>
            <li>
              <Link href="/c/all?age=6-8" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "৬–৮ বছর" : "Ages 6–8"}
              </Link>
            </li>
            <li>
              <Link href="/c/stem-robotics" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "স্টেম কিট" : "STEM Kits"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Parents Column */}
        <div className="md:col-span-2 flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DFE3E1]">
            {isBn ? "অভিভাবক" : "Parents"}
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-[#E3BDBF]">
            <li>
              <Link href="/#safety-promise" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "নিরাপত্তা প্রতিশ্রুতি" : "Safety Promise"}
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "অর্ডার ট্র্যাকিং" : "Track Order"}
              </Link>
            </li>
            <li>
              <Link href="/pages/shipping-policy" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "বিকাশ ও ক্যাশ অন ডেলিভারি" : "bKash & COD"}
              </Link>
            </li>
            <li>
              <Link href="/pages/return-refund-policy" className="hover:text-[#DFE3E1] transition-colors">
                {isBn ? "রিটার্ন নীতিমালা" : "Return Policy"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Our Hubs Column */}
        <div className="md:col-span-4 flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DFE3E1]">
            {isBn ? "আমাদের হাব" : "Our Hubs"}
          </h3>
          <div className="flex flex-col gap-2.5">
            <div className="rounded-xl bg-[#181D1C] border border-[#5B4041] p-4 flex flex-col gap-1">
              <p className="font-semibold text-base text-[#DFE3E1]">{dhakaHubName}</p>
              <p className="text-sm text-[#E3BDBF]">{dhakaHubAddress}</p>
              <p className="font-mono text-[13px] font-medium text-[#DFE3E1] tabular-nums">
                {dhakaHubPhone}
              </p>
            </div>
            <div className="rounded-xl bg-[#181D1C] border border-[#5B4041] p-4 flex flex-col gap-1">
              <p className="font-semibold text-base text-[#DFE3E1]">{chattogramHubName}</p>
              <p className="text-sm text-[#E3BDBF]">{chattogramHubAddress}</p>
              <p className="font-mono text-[13px] font-medium text-[#DFE3E1]">
                {chattogramHubEmail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
