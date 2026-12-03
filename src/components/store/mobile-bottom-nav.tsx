"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Heart, User } from "lucide-react";
import { useWishlistStore } from "@/lib/wishlist-store";
import { useMounted } from "@/lib/use-mounted";
import { useLanguage } from "@/lib/i18n";

export function MobileBottomNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const wishlistCount = useWishlistStore((state) => state.getCount());
  const savedCount = mounted ? wishlistCount : 0;

  // Hide on checkout and admin routes
  if (pathname === "/checkout" || pathname.startsWith("/admin")) {
    return null;
  }

  const navItems = [
    {
      label: isBn ? "হোম" : "Home",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: isBn ? "ক্যাটালগ" : "Catalog",
      href: "/c/all",
      icon: LayoutGrid,
      isActive: pathname.startsWith("/c/") || pathname === "/deals" || pathname === "/new-arrivals" || pathname === "/search",
    },
    {
      label: isBn ? "পছন্দ" : "Saved",
      href: "/wishlist",
      icon: Heart,
      isActive: pathname === "/wishlist",
      badge: savedCount > 0 ? savedCount : undefined,
    },
    {
      label: isBn ? "অ্যাকাউন্ট" : "Account",
      href: "/dashboard",
      icon: User,
      isActive: pathname.startsWith("/dashboard") || pathname.startsWith("/account") || pathname === "/login",
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--surface-container-lowest)] border-t border-[var(--outline-variant)] px-4 py-2 flex items-center justify-around"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors duration-[120ms] ${
              item.isActive
                ? "text-[var(--primary)] font-semibold"
                : "text-[var(--text-muted)] hover:text-[var(--primary)]"
            }`}
          >
            <span className="relative">
              <Icon
                className={`w-5 h-5 ${item.isActive ? "fill-current" : ""}`}
                aria-hidden="true"
              />
              {item.badge !== undefined && (
                <span className="absolute -top-1 -right-2 min-w-4 h-4 px-1 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {item.badge}
                </span>
              )}
            </span>
            <span className="text-xs font-semibold">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
