"use client";

import { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";
import { formatProductAgeLabel } from "@/lib/age-filters";
import { Button } from "@/components/ui/button";
import {
  getAdminKPIsAction,
  getAdminOrdersAction,
  updateOrderStatus,
  updateCodStatus,
} from "@/server/actions/order-actions";
import { getAdminProducts } from "@/server/actions/product-actions";
import { getCategoriesAction, saveCategoryAction } from "@/server/actions/category-actions";
import { getSettingsAction, getPublicSettingsAction, saveSettings } from "@/server/actions/settings-actions";
import type { StoreOrder, ToyProduct, StoreSettings } from "@/types/store";
import {
  Globe,
  Package,
  FolderTree,
  Dock,
  Upload,
  Plus,
  RefreshCw,
  PhoneCall,
  Loader2,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

type CmsTab = "hero" | "products" | "categories" | "footer";

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const userRole = session?.user?.role;
  const isAdminOrSuper = userRole === "ADMIN" || userRole === "SUPER_ADMIN";

  const [activeTab, setActiveTab] = useState<CmsTab>("hero");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isPublishing, startPublishTransition] = useTransition();
  const [publishNotice, setPublishNotice] = useState(false);

  // Operational state
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [products, setProducts] = useState<ToyProduct[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [kpis, setKpis] = useState({
    totalOrders: 0,
    grossSales: 0,
    reconciledCash: 0,
    pendingCashInTransit: 0,
    pendingOrdersCount: 0,
  });

  // Hero & Footer CMS editable state (synced with Turso StoreSettings)
  const [heroBadge, setHeroBadge] = useState("Parent-Approved · Safe & Genuine Brands");
  const [heroTitle, setHeroTitle] = useState("Playtime kids love, safety parents trust.");
  const [heroSubtitle, setHeroSubtitle] = useState(
    "Discover authentic LEGO sets, Hot Wheels tracks, Montessori wooden blocks, and plush companions—curated by age with fast delivery across Dhaka and Bangladesh."
  );
  const [heroPrimaryCta, setHeroPrimaryCta] = useState("Explore all toys");
  const [heroShowAgePills, setHeroShowAgePills] = useState(true);
  const [heroImage, setHeroImage] = useState("/images/stitch/hero-toys.jpg");

  const [footerBio, setFooterBio] = useState(
    "Bangladesh's parent-trusted online toy store—delivering safe, non-toxic, and age-appropriate toys to families across all 64 districts."
  );
  const [dhakaHubAddress, setDhakaHubAddress] = useState("House 14, Road 6, Dhanmondi, Dhaka 1205");
  const [dhakaHubPhone, setDhakaHubPhone] = useState("+880 1712-039707");
  const [chattogramHubAddress, setChattogramHubAddress] = useState(
    "42 Nasirabad Housing Society, Chattogram 4209"
  );
  const [chattogramHubEmail, setChattogramHubEmail] = useState("support@khelnabazar.com.bd");

  const loadDashboardData = async () => {
    try {
      const [kpiRes, ordersRes, productsRes, catsRes, settingsRes] = await Promise.all([
        getAdminKPIsAction(),
        getAdminOrdersAction({ limit: 8 }),
        getAdminProducts(),
        getCategoriesAction(),
        isAdminOrSuper ? getSettingsAction() : getPublicSettingsAction(),
      ]);

      if (kpiRes.success && kpiRes.kpis) setKpis(kpiRes.kpis);
      if (ordersRes.success && ordersRes.orders) setOrders(ordersRes.orders);
      if (productsRes.products) setProducts(productsRes.products);
      if (catsRes.success && catsRes.categories) setCategories(catsRes.categories);

      const s = (settingsRes as { settings?: Partial<StoreSettings> }).settings;
      if (s) {
        if (s.heroBadge) setHeroBadge(s.heroBadge);
        if (s.heroTitle) setHeroTitle(s.heroTitle);
        if (s.heroSubtitle) setHeroSubtitle(s.heroSubtitle);
        if (s.heroPrimaryCta) setHeroPrimaryCta(s.heroPrimaryCta);
        if (typeof s.heroShowAgePills === "boolean") setHeroShowAgePills(s.heroShowAgePills);
        if (s.heroImage) setHeroImage(s.heroImage);
        if (s.footerBio) setFooterBio(s.footerBio);
        if (s.dhakaHubAddress) setDhakaHubAddress(s.dhakaHubAddress);
        if (s.dhakaHubPhone) setDhakaHubPhone(s.dhakaHubPhone);
        if (s.chattogramHubAddress) setChattogramHubAddress(s.chattogramHubAddress);
        if (s.chattogramHubEmail) setChattogramHubEmail(s.chattogramHubEmail);
      }
    } catch (err: any) {
      console.error("Failed to load admin dashboard:", err);
      toast.error("Could not load dashboard metrics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [isAdminOrSuper]);

  const handlePublishChanges = () => {
    if (!isAdminOrSuper) {
      toast.error("Only Admin accounts can publish storefront CMS changes.");
      return;
    }

    startPublishTransition(async () => {
      const res = await saveSettings({
        heroBadge: heroBadge.trim(),
        heroTitle: heroTitle.trim(),
        heroSubtitle: heroSubtitle.trim(),
        heroPrimaryCta: heroPrimaryCta.trim(),
        heroShowAgePills,
        heroImage: heroImage.trim() || "/images/stitch/hero-toys.jpg",
        footerBio: footerBio.trim(),
        dhakaHubAddress: dhakaHubAddress.trim(),
        dhakaHubPhone: dhakaHubPhone.trim(),
        chattogramHubAddress: chattogramHubAddress.trim(),
        chattogramHubEmail: chattogramHubEmail.trim(),
      });

      if (res.success) {
        setPublishNotice(true);
        setTimeout(() => setPublishNotice(false), 2600);
        toast.success("Published to live storefront!");
      } else {
        toast.error(res.error || "Failed to publish storefront settings.");
      }
    });
  };

  const handleToggleFeaturedCategory = async (cat: any) => {
    if (!isAdminOrSuper) return;
    const res = await saveCategoryAction({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description || null,
      sortOrder: cat.sortOrder || 0,
      isFeatured: !cat.isFeatured,
    });
    if (res.success) {
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, isFeatured: !cat.isFeatured } : c))
      );
      toast.success(`Updated "${cat.name}" storefront visibility.`);
    } else {
      toast.error(res.error || "Could not update category.");
    }
  };

  const handleQuickConfirm = async (orderId: string) => {
    const res = await updateOrderStatus(orderId, "CONFIRMED");
    if (res.success) {
      toast.success("Order confirmed and moved to packing.");
      loadDashboardData();
    } else {
      toast.error(res.error || "Failed to confirm order.");
    }
  };

  const handleQuickReconcile = async (orderId: string, amount: number) => {
    const res = await updateCodStatus(orderId, "COLLECTED", amount);
    if (res.success) {
      toast.success(`Reconciled ৳${amount.toLocaleString()} COD cash.`);
      loadDashboardData();
    } else {
      toast.error(res.error || "Failed to reconcile COD cash.");
    }
  };

  const lowStockProducts = products.filter((p) => p.stock <= 5);
  const pendingOrders = orders.filter((o) => o.status === "PENDING_CONFIRMATION");
  const firstPending = pendingOrders[0];

  const cmsTabs: Array<{ id: CmsTab; label: string; mobileLabel: string; icon: any }> = [
    { id: "hero", label: "Overview & Hero", mobileLabel: "Hero", icon: Globe },
    { id: "products", label: "Products & Stock", mobileLabel: "Products", icon: Package },
    { id: "categories", label: "Categories & Ages", mobileLabel: "Categories", icon: FolderTree },
    { id: "footer", label: "Footer & Hubs", mobileLabel: "Footer", icon: Dock },
  ];

  return (
    <div className="space-y-6">
      {/* Action Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-2xl sm:text-[28px] font-bold text-[var(--text-primary)]">
            Storefront CMS &amp; Operations
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Live Turso inventory, COD dispatch metrics, and storefront hero editor
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {publishNotice && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-3 py-1.5 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Published to live storefront!
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              loadDashboardData();
            }}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 h-9 rounded-full bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          {isAdminOrSuper && (
            <button
              type="button"
              onClick={handlePublishChanges}
              disabled={isPublishing}
              className="inline-flex items-center justify-center gap-2 h-9 sm:h-10 rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-4 sm:px-5 text-xs sm:text-sm font-semibold hover:bg-[var(--primary-container)] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isPublishing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isPublishing ? "Publishing..." : "Publish changes"}</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Summary Strip (4 Cards matching Stitch Admin CMS) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 items-stretch">
        <article className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-1 h-full">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Total Orders</span>
          <p className="font-headline text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {kpis.totalOrders}
          </p>
          <span className="text-xs font-semibold text-[var(--secondary)]">
            {kpis.pendingOrdersCount} pending confirm
          </span>
        </article>

        <article className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-1 h-full">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Gross Revenue</span>
          <p className="font-headline text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {formatPrice(kpis.grossSales)}
          </p>
          <span className="text-xs font-semibold text-[var(--secondary)]">
            Reconciled: {formatPrice(kpis.reconciledCash)}
          </span>
        </article>

        <article className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-1 h-full">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Active Toys</span>
          <p className="font-headline text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {products.length}
          </p>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            {categories.length} categories
          </span>
        </article>

        <article className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-4 flex flex-col justify-between gap-1 h-full">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Low Stock</span>
          <p
            className={`font-headline text-2xl font-bold tabular-nums ${
              lowStockProducts.length > 0 ? "text-[var(--primary)]" : "text-[var(--secondary)]"
            }`}
          >
            {lowStockProducts.length}
          </p>
          <span
            className={`text-xs font-semibold ${
              lowStockProducts.length > 0 ? "text-[var(--primary)]" : "text-[var(--secondary)]"
            }`}
          >
            {lowStockProducts.length > 0 ? "Needs restock" : "All stocked"}
          </span>
        </article>
      </section>

      {/* Switchable CMS Workspace Pills */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="CMS Workspace Tabs">
        {cmsTabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors duration-[120ms] cursor-pointer ${
                active
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : "bg-[var(--surface-container-lowest)] text-[var(--text-primary)] border border-[var(--outline-variant)] hover:border-[var(--primary)]"
              }`}
            >
              <Icon className="w-4 h-4 hidden sm:inline" aria-hidden="true" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.mobileLabel}</span>
            </button>
          );
        })}
      </div>

      {/* PANEL 1: Overview & Hero Banner Editor + Live Operations */}
      {activeTab === "hero" && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Hero Form Editor */}
            <div className="lg:col-span-7 rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-5 sm:p-6 flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                  Hero section content
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  Control the homepage hero headline, safety badge, CTA, and featured showcase banner.
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="hero-badge-input" className="text-xs font-semibold text-[var(--text-primary)]">
                  Safety Badge Text
                </label>
                <input
                  id="hero-badge-input"
                  type="text"
                  value={heroBadge}
                  onChange={(e) => setHeroBadge(e.target.value)}
                  className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-sm text-[var(--text-primary)] px-3.5 py-2 focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="hero-title-input" className="text-xs font-semibold text-[var(--text-primary)]">
                  Hero Headline
                </label>
                <input
                  id="hero-title-input"
                  type="text"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-sm text-[var(--text-primary)] px-3.5 py-2 focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="hero-desc-input" className="text-xs font-semibold text-[var(--text-primary)]">
                  Hero Subheadline
                </label>
                <textarea
                  id="hero-desc-input"
                  rows={3}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-sm text-[var(--text-primary)] px-3.5 py-2 focus:border-[var(--primary)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="hero-cta-input" className="text-xs font-semibold text-[var(--text-primary)]">
                    Primary Button Label
                  </label>
                  <input
                    id="hero-cta-input"
                    type="text"
                    value={heroPrimaryCta}
                    onChange={(e) => setHeroPrimaryCta(e.target.value)}
                    className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-sm text-[var(--text-primary)] px-3.5 py-2 focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="hero-promo-select" className="text-xs font-semibold text-[var(--text-primary)]">
                    Show Quick Age Pills
                  </label>
                  <select
                    id="hero-promo-select"
                    value={heroShowAgePills ? "enabled" : "hidden"}
                    onChange={(e) => setHeroShowAgePills(e.target.value === "enabled")}
                    className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-sm text-[var(--text-primary)] px-3.5 py-2 focus:border-[var(--primary)] focus:outline-none"
                  >
                    <option value="enabled">Enabled (4 Age Stages)</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Live Hero Preview Card */}
            <div className="lg:col-span-5 rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[var(--text-muted)]">Live Hero Preview</span>
                <span className="text-[var(--secondary)]">Desktop &amp; Mobile</span>
              </div>
              <div className="relative w-full h-44 rounded-lg overflow-hidden border border-[var(--outline-variant)] bg-[var(--surface-container-low)]">
                <Image
                  src={heroImage || "/images/stitch/hero-toys.jpg"}
                  alt="Hero preview banner"
                  fill
                  className="object-cover"
                  sizes="420px"
                />
              </div>
              <span className="self-start rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-2.5 py-1 text-xs font-semibold">
                {heroBadge}
              </span>
              <h3 className="font-headline text-xl font-semibold text-[var(--text-primary)]">
                {heroTitle}
              </h3>
              <p className="text-sm text-[var(--text-muted)] line-clamp-3">{heroSubtitle}</p>
              <span className="self-start rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-4 py-2 text-xs font-semibold">
                {heroPrimaryCta}
              </span>
            </div>
          </section>

          {/* Pending Phone Confirmation Alert + Live Recent Orders Table */}
          {firstPending && (
            <div className="rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center shrink-0">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[var(--text-primary)]">
                    {pendingOrders.length} New Order{pendingOrders.length > 1 ? "s" : ""} Awaiting Phone Confirmation
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Order <strong className="font-mono">{firstPending.orderNumber}</strong> by{" "}
                    {firstPending.customerName} ({firstPending.customerPhone}).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() => handleQuickConfirm(firstPending.id)}
                >
                  Confirm via Phone
                </Button>
                <Link href="/admin/orders">
                  <Button type="button" size="sm" variant="outline">
                    View Orders
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* Recent Live Orders Card */}
          <section className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-lg font-semibold text-[var(--text-primary)]">
                  Recent Orders &amp; COD Remittance
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Pending Cash in Transit: <strong className="font-mono">{formatPrice(kpis.pendingCashInTransit)}</strong>
                </p>
              </div>
              <Link href="/admin/orders">
                <Button variant="outline" size="sm" className="text-xs">
                  <span>Open Orders Console</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
                <span>Loading live Turso records...</span>
              </div>
            ) : orders.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                No customer orders placed yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--outline-variant)] text-xs font-semibold text-[var(--text-muted)]">
                      <th className="py-3 pr-4">Order</th>
                      <th className="py-3 pr-4">Customer</th>
                      <th className="py-3 pr-4">Total</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--surface-container)]">
                    {orders.slice(0, 6).map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-3 pr-4 font-mono text-xs font-semibold text-[var(--primary)]">
                          {ord.orderNumber || ord.id.slice(0, 8)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="font-semibold text-[var(--text-primary)] block">
                            {ord.customerName}
                          </span>
                          <span className="text-xs text-[var(--text-muted)]">{ord.customerPhone}</span>
                        </td>
                        <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                          {formatPrice(ord.total)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-2.5 py-0.5 text-xs font-semibold">
                            {ord.status.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-2 whitespace-nowrap">
                          {ord.status === "PENDING_CONFIRMATION" && (
                            <button
                              type="button"
                              onClick={() => handleQuickConfirm(ord.id)}
                              className="rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-3 py-1 text-xs font-semibold cursor-pointer"
                            >
                              Confirm
                            </button>
                          )}
                          {ord.status === "SHIPPED" &&
                            ord.paymentMethod === "CASH_ON_DELIVERY" &&
                            ord.codStatus === "UNCOLLECTED" && (
                              <button
                                type="button"
                                onClick={() => handleQuickReconcile(ord.id, ord.total)}
                                className="rounded-full bg-[var(--secondary)] text-[var(--on-secondary)] px-3 py-1 text-xs font-semibold cursor-pointer"
                              >
                                Mark Collected
                              </button>
                            )}
                          <Link
                            href="/admin/orders"
                            className="inline-block rounded-full border border-[var(--outline-variant)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]"
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* PANEL 2: Products & Stock CMS */}
      {activeTab === "products" && (
        <section className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                Product inventory &amp; pricing
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Add, price, or update safety labels for toys across the storefront and catalog.
              </p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 h-10 rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-4 text-sm font-semibold hover:bg-[var(--primary-container)]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Manage &amp; Add Toys</span>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--outline-variant)] text-xs font-semibold text-[var(--text-muted)]">
                  <th className="py-3 pr-4">Toy Name</th>
                  <th className="py-3 pr-4">Age Stage</th>
                  <th className="py-3 pr-4">Safety Tag</th>
                  <th className="py-3 pr-4">Price (BDT)</th>
                  <th className="py-3 pr-4">Stock</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--surface-container)]">
                {products.map((prod) => (
                  <tr key={prod.id}>
                    <td className="py-3 pr-4 font-semibold text-[var(--text-primary)]">
                      {prod.name}
                    </td>
                    <td className="py-3 pr-4 text-[var(--text-muted)]">
                      {formatProductAgeLabel(prod.minAgeMonths, prod.maxAgeMonths)}
                    </td>
                    <td className="py-3 pr-4 text-[var(--text-muted)]">
                      {prod.material || (prod.chokingHazard ? "Small Parts Caution" : "Non-toxic verified")}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums font-semibold">
                      {formatPrice(prod.basePrice)}
                    </td>
                    <td
                      className={`py-3 pr-4 tabular-nums font-semibold ${
                        prod.stock <= 5 ? "text-[var(--primary)]" : "text-[var(--text-primary)]"
                      }`}
                    >
                      {prod.stock <= 5 ? `${prod.stock} left` : prod.stock}
                    </td>
                    <td className="py-3">
                      {prod.stock <= 5 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] text-[var(--on-accent)] px-2.5 py-1 text-xs font-semibold">
                          <AlertTriangle className="w-3 h-3" /> Low stock
                        </span>
                      ) : (
                        <span className="rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] px-2.5 py-1 text-xs font-semibold">
                          Published
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* PANEL 3: Categories & Age Stages CMS */}
      {activeTab === "categories" && (
        <section className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                Product categories &amp; age stages
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Toggle featured category visibility or open full category taxonomy controls.
              </p>
            </div>
            <Link
              href="/admin/categories"
              className="inline-flex items-center gap-1.5 h-10 rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-4 text-sm font-semibold hover:bg-[var(--primary-container)]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Edit Categories</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h3 className="font-semibold text-base text-[var(--text-primary)] truncate">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">
                    {cat.productCount || 0} toys · /{cat.slug}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(cat.isFeatured)}
                  onChange={() => handleToggleFeaturedCategory(cat)}
                  aria-label={`Feature ${cat.name}`}
                  className="rounded text-[var(--primary)] focus:ring-[var(--primary)] w-4 h-4 cursor-pointer shrink-0"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PANEL 4: Footer & Hubs CMS */}
      {activeTab === "footer" && (
        <section className="rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-xl sm:text-2xl font-semibold text-[var(--text-primary)]">
                Footer &amp; Bangladesh hubs
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Update the dark 4-column footer description and Dhaka/Chattogram hub details.
              </p>
            </div>
            {isAdminOrSuper && (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handlePublishChanges}
                isLoading={isPublishing}
              >
                Publish footer updates
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="footer-bio" className="text-xs font-semibold text-[var(--text-primary)]">
              Footer Brand Description
            </label>
            <textarea
              id="footer-bio"
              rows={2}
              value={footerBio}
              onChange={(e) => setFooterBio(e.target.value)}
              className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-sm text-[var(--text-primary)] px-3.5 py-2 focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4 flex flex-col gap-2.5">
              <h3 className="font-semibold text-base text-[var(--text-primary)]">BD · Dhaka Hub</h3>
              <input
                type="text"
                value={dhakaHubAddress}
                onChange={(e) => setDhakaHubAddress(e.target.value)}
                aria-label="Dhaka hub address"
                className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] text-sm px-3 py-2"
              />
              <input
                type="text"
                value={dhakaHubPhone}
                onChange={(e) => setDhakaHubPhone(e.target.value)}
                aria-label="Dhaka hub phone"
                className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] font-mono text-sm px-3 py-2"
              />
            </div>

            <div className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-4 flex flex-col gap-2.5">
              <h3 className="font-semibold text-base text-[var(--text-primary)]">
                BD · Chattogram Hub
              </h3>
              <input
                type="text"
                value={chattogramHubAddress}
                onChange={(e) => setChattogramHubAddress(e.target.value)}
                aria-label="Chattogram hub address"
                className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] text-sm px-3 py-2"
              />
              <input
                type="text"
                value={chattogramHubEmail}
                onChange={(e) => setChattogramHubEmail(e.target.value)}
                aria-label="Chattogram hub email"
                className="rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] font-mono text-sm px-3 py-2"
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
