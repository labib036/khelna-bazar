"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Layers,
  Tag,
  Settings,
  Store,
  Menu,
  X,
  LogOut,
  Users,
  ShieldAlert,
  ExternalLink,
  FolderTree,
  BarChart3,
  UserCheck,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const sessionResult = useSession();
  const user = sessionResult?.data?.user;
  const userRole = (user?.role as string) || "STAFF";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
    toast.success("Signed out successfully.");
  };

  const isSuperAdmin = userRole === "SUPER_ADMIN";
  const isAdminOrSuper = userRole === "ADMIN" || isSuperAdmin;

  const navItems = [
    { label: "Overview & Hero CMS", href: "/admin/dashboard", icon: LayoutDashboard, exact: true },
    { label: "Orders & COD Cash", href: "/admin/orders", icon: ShoppingBag, exact: false },
    ...(isAdminOrSuper
      ? [
          { label: "Products & Stock", href: "/admin/products", icon: Package, exact: false },
          { label: "Categories & Ages", href: "/admin/categories", icon: FolderTree, exact: false },
          { label: "Inventory Alerts", href: "/admin/inventory", icon: Layers, exact: false },
          { label: "Coupons & Deals", href: "/admin/coupons", icon: Tag, exact: false },
          { label: "Customers", href: "/admin/customers", icon: UserCheck, exact: false },
          { label: "Sales Reports", href: "/admin/reports", icon: BarChart3, exact: false },
          { label: "Store & Hubs Settings", href: "/admin/settings", icon: Settings, exact: false },
        ]
      : []),
    ...(isSuperAdmin
      ? [
          { label: "Staff Accounts", href: "/admin/staff", icon: Users, exact: false },
          { label: "Security Audit Logs", href: "/admin/audit-logs", icon: ShieldAlert, exact: false },
        ]
      : []),
  ];

  const isItemActive = (href: string, exact: boolean) => {
    if (exact) {
      return pathname === href || pathname === "/admin";
    }
    return pathname.startsWith(href);
  };

  return (
    <div
      data-testid="admin-dashboard-shell"
      className="min-h-dvh bg-[var(--surface)] text-[var(--text-primary)] flex flex-col font-sans"
    >
      {/* Fixed Top Admin Header Bar (Matches Stitch Admin CMS Topbar) */}
      <header className="sticky top-0 z-40 h-16 bg-[var(--surface-container-lowest)] border-b border-[var(--outline-variant)] px-4 sm:px-6 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--surface-container-low)] border border-[var(--outline-variant)] text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer shrink-0"
            aria-label="Open admin menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <Link href="/admin/dashboard" className="flex items-center gap-2.5 shrink-0">
            <div className="relative w-9 h-9 rounded-full overflow-hidden bg-white border border-[var(--outline-variant)] shrink-0">
              <Image
                src="/images/khelna-bazar-logo.png"
                alt="KhelnaBazar logo"
                fill
                className="object-cover"
                sizes="36px"
              />
            </div>
            <span className="font-headline font-bold text-lg text-[var(--primary)]">
              KhelnaBazar
            </span>
          </Link>

          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-2.5 py-1 text-xs font-semibold shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Storefront CMS</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 rounded-full bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] px-3 sm:px-4 text-xs sm:text-sm font-semibold hover:bg-[var(--surface-container-low)] transition-colors duration-[120ms]"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">View storefront</span>
            <span className="sm:hidden">Store</span>
          </Link>
        </div>
      </header>

      {/* Main Responsive Workspace (Max-Width 1280px 12-Col Grid) */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start kb-animate">
        {/* Desktop Left Navigation Card & Mobile Drawer */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/50 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <aside
          data-testid="admin-sidebar"
          className={`${
            isSidebarOpen
              ? "fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto p-4 shadow-xl"
              : "hidden lg:flex lg:col-span-3"
          } flex-col gap-3 rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-4 lg:sticky lg:top-24`}
        >
          {/* Profile Summary */}
          <div className="flex items-center justify-between px-2 pb-3 border-b border-[var(--surface-container)]">
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[var(--text-primary)] truncate">
                {user?.name || "Store Manager"}
              </p>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {userRole.replace(/_/g, " ")} · Dhaka
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-full text-[var(--text-muted)] hover:text-[var(--primary)] cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Buttons */}
          <nav aria-label="Admin Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isItemActive(item.href, item.exact);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors duration-[120ms] ${
                    active
                      ? "bg-[var(--primary)] text-[var(--on-primary)]"
                      : "text-[var(--text-primary)] hover:bg-[var(--surface-container-low)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Sign Out */}
          <div className="pt-3 border-t border-[var(--surface-container)] mt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-subtle)] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main CMS Content Area */}
        <main className="lg:col-span-9 min-w-0 w-full space-y-6">
          {children}
        </main>
      </div>

      {/* Mobile Sticky Bottom Admin Navigation */}
      <nav
        aria-label="Mobile Admin Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--surface-container-lowest)] border-t border-[var(--outline-variant)] px-4 py-2 flex items-center justify-around"
      >
        <Link
          href="/"
          className="flex flex-col items-center gap-0.5 text-[var(--text-muted)] hover:text-[var(--primary)]"
        >
          <Store className="w-5 h-5" aria-hidden="true" />
          <span className="text-xs font-semibold">Store</span>
        </Link>
        <Link
          href="/admin/dashboard"
          className={`flex flex-col items-center gap-0.5 ${
            pathname === "/admin/dashboard" ? "text-[var(--primary)] font-semibold" : "text-[var(--text-muted)]"
          }`}
        >
          <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
          <span className="text-xs font-semibold">CMS</span>
        </Link>
        <Link
          href="/admin/orders"
          className={`flex flex-col items-center gap-0.5 ${
            pathname.startsWith("/admin/orders") ? "text-[var(--primary)] font-semibold" : "text-[var(--text-muted)]"
          }`}
        >
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          <span className="text-xs font-semibold">Orders</span>
        </Link>
        {isAdminOrSuper && (
          <Link
            href="/admin/products"
            className={`flex flex-col items-center gap-0.5 ${
              pathname.startsWith("/admin/products") ? "text-[var(--primary)] font-semibold" : "text-[var(--text-muted)]"
            }`}
          >
            <Package className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-semibold">Catalog</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
