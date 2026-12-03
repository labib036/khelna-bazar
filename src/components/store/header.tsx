"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { useCartStore } from "@/lib/cart-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { useSession, signOut } from "next-auth/react";
import { formatPrice } from "@/lib/utils";
import { useMounted } from "@/lib/use-mounted";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LanguageToggle, useLanguage } from "@/lib/i18n";
import { CommandPalette } from "@/components/ui/command-palette";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Phone,
  Package,
  ArrowRight,
  ShieldCheck,
  Loader2,
  LayoutDashboard,
} from "lucide-react";

const AGE_RANGES = [
  { label: "Ages 1–2", query: "1-2" },
  { label: "Ages 3–5", query: "3-5" },
  { label: "Ages 6–8", query: "6-8" },
  { label: "Ages 9–12", query: "9-12" },
];

const MOBILE_CATEGORIES = [
  { id: "all", name: "All Toys", slug: "all" },
  { id: "stem", name: "STEM & Robotics", slug: "stem-robotics" },
  { id: "blocks", name: "Building Blocks & Lego", slug: "building-blocks" },
  { id: "baby", name: "Baby & Toddler Montessori", slug: "baby-toddler" },
  { id: "rc", name: "RC & Diecast Vehicles", slug: "rc-vehicles" },
  { id: "dolls", name: "Action Figures & Dolls", slug: "action-figures-dolls" },
];

interface SearchResultItem {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  comparePrice?: number | null;
  images: { url: string }[];
  categories: { name: string; slug: string }[];
}

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useMounted();
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const sessionResult = useSession();
  const session = sessionResult?.data;
  const user = session?.user;
  const isStaffOrAdmin =
    user?.role === "ADMIN" || user?.role === "STAFF" || user?.role === "SUPER_ADMIN";

  const { toggleCart, getItemCount } = useCartStore();
  const wishlistCount = useWishlistStore((state) => state.getCount());

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useLockBodyScroll(isMobileMenuOpen);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.products || []);
        }
      } catch {
        // search fetch failed gracefully
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSearchFocused(false);
        setIsUserMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (selectedIndex >= 0 && searchResults[selectedIndex]) {
      router.push(`/p/${searchResults[selectedIndex].slug}`);
      setIsSearchFocused(false);
      return;
    }
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchFocused(false);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!isSearchFocused || searchResults.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleSearchSubmit();
    }
  };

  const itemCount = mounted ? getItemCount() : 0;
  const countWishlist = mounted ? wishlistCount : 0;

  const navLinks = [
    { label: isBn ? "হোম" : "Home", href: "/", active: pathname === "/" },
    {
      label: isBn ? "বয়স অনুযায়ী কিনুন" : "Shop by Age",
      href: "/c/all",
      active: pathname.startsWith("/c/") || pathname === "/deals" || pathname === "/new-arrivals",
    },
    {
      label: isBn ? "স্টেম ও শিক্ষা" : "STEM & Learning",
      href: "/c/stem-robotics",
      active: pathname === "/c/stem-robotics",
    },
    {
      label: isBn ? "নিরাপত্তা প্রতিশ্রুতি" : "Parent Safety",
      href: "/#safety-promise",
      active: false,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border-b border-[var(--outline-variant)] shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-2.5 md:gap-0">
        {/* Main Header Row */}
        <div className="flex items-center justify-between gap-3 lg:gap-6">
          {/* Left: Mobile Drawer Button + Brand Lockup */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--surface-container-low)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden bg-white border border-[var(--outline-variant)] shrink-0">
                <Image
                  src={siteConfig.logo.path}
                  alt="KhelnaBazar.com.bd logo"
                  width={44}
                  height={44}
                  priority
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-lg sm:text-xl font-bold text-[var(--primary)] leading-tight">
                  KhelnaBazar
                </span>
                <span className="hidden sm:block text-xs font-semibold text-[var(--text-muted)] leading-tight">
                  {isBn ? "বাংলাদেশ টয় স্টোর" : "Bangladesh Toy Store"}
                </span>
              </div>
            </Link>
          </div>

          {/* Primary Navigation (Desktop) */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 shrink-0">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-semibold whitespace-nowrap transition-colors duration-[120ms] ${
                  item.active
                    ? "text-[var(--primary)] border-b-2 border-[var(--primary)] pb-1"
                    : "text-[var(--text-primary)] hover:text-[var(--primary)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Searchbar with Autocomplete */}
          <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-md relative">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="flex items-center rounded-full bg-[var(--surface-container-low)] border border-[var(--outline-variant)] px-4 py-1 focus-within:border-[var(--primary)] focus-within:bg-[var(--surface-container-lowest)] transition-colors duration-[120ms]"
            >
              <input
                type="search"
                aria-label="Search toys"
                placeholder={
                  isBn
                    ? "লেগো, হট হুইলস, কাঠের ব্লক বা বয়স খুঁজুন..."
                    : "Search LEGO, Hot Wheels, wooden blocks, or age..."
                }
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedIndex(-1);
                }}
                onFocus={() => setIsSearchFocused(true)}
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
                className="w-full bg-transparent border-0 text-sm text-[var(--text-primary)] placeholder:text-[var(--outline)] focus:ring-0 focus:outline-none py-1.5"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--on-primary)] shrink-0 hover:bg-[var(--primary-container)] transition-colors duration-[120ms] cursor-pointer ml-2"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {/* Live Autocomplete Popover */}
            {isSearchFocused && (
              <div
                role="listbox"
                className="absolute top-12 left-0 right-0 bg-[var(--surface-container-lowest)] text-[var(--text-primary)] rounded-2xl border border-[var(--outline-variant)] shadow-lg p-3 z-50 text-xs"
              >
                {searchResults.length > 0 ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between pb-2 mb-1 border-b border-[var(--surface-container)] text-[11px] font-semibold text-[var(--text-muted)]">
                      <span>Matching Toys ({searchResults.length})</span>
                      <button
                        type="button"
                        onClick={() => setIsCommandPaletteOpen(true)}
                        className="text-[var(--primary)] hover:underline cursor-pointer"
                      >
                        Quick Jump (⌘K)
                      </button>
                    </div>
                    {searchResults.map((item, idx) => {
                      const isHighlighted = idx === selectedIndex;
                      const imgUrl = item.images?.[0]?.url || "/images/toy-placeholder.svg";
                      const catName = item.categories?.[0]?.name || "Toys";
                      return (
                        <div
                          key={item.id}
                          role="option"
                          aria-selected={isHighlighted}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => {
                            router.push(`/p/${item.slug}`);
                            setIsSearchFocused(false);
                          }}
                          className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                            isHighlighted
                              ? "bg-[var(--surface-container-low)] text-[var(--primary)]"
                              : "hover:bg-[var(--surface-container-low)]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-[var(--surface-container-low)] shrink-0 border border-[var(--outline-variant)]">
                              <Image
                                src={imgUrl}
                                alt={item.name}
                                fill
                                className="object-cover"
                                sizes="36px"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="font-semibold text-sm truncate block text-[var(--text-primary)]">
                                {item.name}
                              </span>
                              <span className="text-xs text-[var(--secondary)] block truncate">
                                {catName}
                              </span>
                            </div>
                          </div>
                          <span className="font-mono font-semibold text-sm text-[var(--text-primary)] tabular-nums shrink-0 ml-3">
                            {formatPrice(item.basePrice)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : isSearching ? (
                  <div className="p-4 text-center text-xs text-[var(--text-muted)] flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
                    <span>Searching catalog...</span>
                  </div>
                ) : (
                  <div className="p-3 text-center text-xs text-[var(--text-muted)]">
                    Type at least 2 characters to search toys, brands, or categories.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Global Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${countWishlist})`}
              className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] transition-colors duration-[120ms] hover:bg-[var(--surface-variant)] hover:text-[var(--primary)]"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              {countWishlist > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {countWishlist}
                </span>
              )}
            </Link>

            {/* Sign in / Account Menu (Desktop & Tablet) */}
            <div className="relative hidden sm:block" ref={userMenuRef}>
              {mounted && user ? (
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  className="inline-flex items-center justify-center gap-2 h-10 rounded-full bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] px-4 text-sm font-semibold transition-colors duration-[120ms] hover:bg-[var(--surface-container-low)] cursor-pointer"
                  aria-label="Account menu"
                  aria-expanded={isUserMenuOpen}
                >
                  <User className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                  <span className="max-w-[96px] truncate">{user.name?.split(" ")[0] || "Account"}</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 h-10 rounded-full bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] px-4 text-sm font-semibold transition-colors duration-[120ms] hover:bg-[var(--surface-container-low)]"
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                  <span>{isBn ? "লগইন" : "Sign in"}</span>
                </Link>
              )}

              {isUserMenuOpen && mounted && user && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] shadow-lg p-2.5 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-[var(--surface-container)] mb-1">
                    <span className="font-semibold text-sm text-[var(--text-primary)] block truncate">
                      {user.name || "Customer"}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] block truncate">
                      {user.email || user.phone}
                    </span>
                  </div>

                  {isStaffOrAdmin ? (
                    <Link
                      href="/admin/dashboard"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-[var(--secondary)] hover:bg-[var(--surface-container-low)] font-semibold"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Open Storefront CMS</span>
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/dashboard"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-[var(--text-primary)] hover:bg-[var(--surface-container-low)] font-semibold"
                      >
                        <User className="w-4 h-4" />
                        <span>My Account</span>
                      </Link>
                      <Link
                        href="/dashboard/orders"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-[var(--text-primary)] hover:bg-[var(--surface-container-low)] font-semibold"
                      >
                        <Package className="w-4 h-4" />
                        <span>My Orders</span>
                      </Link>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={async () => {
                      setIsUserMenuOpen(false);
                      await signOut({ callbackUrl: "/login" });
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-[var(--danger)] hover:bg-[var(--danger-subtle)] font-semibold cursor-pointer mt-1"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>

            {/* Shopping Bag Pill Button with Honey Gold Numeric Badge */}
            <button
              type="button"
              onClick={toggleCart}
              aria-label={`Shopping bag with ${itemCount} items`}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-9 sm:h-10 rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-3 sm:px-4 text-xs sm:text-sm font-semibold transition-colors duration-[120ms] hover:bg-[var(--primary-container)] cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{isBn ? "ব্যাগ" : "Bag"}</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-[11px] font-bold tabular-nums">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="md:hidden flex items-center w-full rounded-full bg-[var(--surface-container-low)] border border-[var(--outline-variant)] px-3 py-1 focus-within:border-[var(--primary)] focus-within:bg-[var(--surface-container-lowest)]"
        >
          <input
            type="search"
            aria-label="Search toys"
            placeholder={isBn ? "লেগো, হট হুইলস বা বয়স খুঁজুন..." : "Search LEGO, Hot Wheels, or age..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent border-0 text-sm text-[var(--text-primary)] placeholder:text-[var(--outline)] focus:ring-0 focus:outline-none py-1"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--on-primary)] shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </form>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/55"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full bg-[var(--surface-container-lowest)] text-[var(--text-primary)] p-5 flex flex-col justify-between overflow-y-auto z-10 shadow-xl border-r border-[var(--outline-variant)]">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--surface-container)]">
                <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2.5">
                  <div className="relative w-8 h-8 rounded-full overflow-hidden bg-white border border-[var(--outline-variant)]">
                    <Image src={siteConfig.logo.path} alt="KhelnaBazar" width={32} height={32} className="object-cover" />
                  </div>
                  <span className="font-heading font-bold text-base text-[var(--primary)]">KhelnaBazar</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--primary)] rounded-full cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  Browse Storefront
                </span>
                {MOBILE_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/c/${cat.slug}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2 px-2 rounded-xl text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-container-low)] hover:text-[var(--primary)]"
                  >
                    <span>{cat.name}</span>
                    <ArrowRight className="w-4 h-4 text-[var(--outline)]" />
                  </Link>
                ))}
                <Link
                  href="/gift-finder"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2 px-2 rounded-xl text-sm font-semibold text-[var(--secondary)] hover:bg-[var(--surface-container-low)]"
                >
                  <span>Gift Finder Quiz</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="space-y-2 pt-3 border-t border-[var(--surface-container)]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
                  Shop by Age
                </span>
                <div className="flex flex-wrap gap-2">
                  {AGE_RANGES.map((age) => (
                    <Link
                      key={age.query}
                      href={`/c/all?age=${age.query}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="rounded-full bg-[var(--surface-container-low)] border border-[var(--outline-variant)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]"
                    >
                      {age.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--surface-container)] space-y-3">
              {mounted && user && isStaffOrAdmin && (
                <Link
                  href="/admin/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] text-xs font-semibold"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Open Storefront CMS</span>
                </Link>
              )}
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Language / ভাষা</span>
                <LanguageToggle />
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Theme</span>
                <ThemeToggle />
              </div>
              <a
                href={`tel:${siteConfig.contact.hotline}`}
                className="flex items-center gap-2 text-xs font-semibold text-[var(--primary)] pt-1"
              >
                <Phone className="w-4 h-4" />
                <span>Helpline: {siteConfig.contact.hotline}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
    </header>
  );
}
