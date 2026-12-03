"use client";

import { useState, useEffect } from "react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  getAdminCoupons,
  createCoupon,
  toggleCouponActive,
  deleteCoupon,
} from "@/server/actions/coupon-actions";
import { Tag, Plus, Check, Trash2, X, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface CouponRecord {
  id: string;
  code: string;
  type: string;
  value: number;
  minSpend: number;
  active: boolean;
  endsAt: Date | string;
  usageCount: number;
  usageLimit: number;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<"PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SHIPPING">("PERCENTAGE");
  const [newValue, setNewValue] = useState("10");
  const [newMinSpend, setNewMinSpend] = useState("1000");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCoupons = async () => {
    setLoading(true);
    const res = await getAdminCoupons();
    if (res.success && res.coupons) {
      setCoupons(res.coupons as any);
    } else {
      toast.error(res.error || "Failed to fetch coupons.");
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) {
      toast.error("Please enter a coupon code.");
      return;
    }

    setIsSubmitting(true);
    const res = await createCoupon({
      code: newCode.trim().toUpperCase(),
      type: newType,
      value: parseInt(newValue) || 10,
      minSpend: parseInt(newMinSpend) || 500,
    });
    setIsSubmitting(false);

    if (res.success) {
      toast.success(`Coupon "${newCode.toUpperCase()}" created successfully!`);
      setShowAddModal(false);
      setNewCode("");
      await loadCoupons();
    } else {
      toast.error(res.error || "Failed to create coupon.");
    }
  };

  const handleToggle = async (id: string) => {
    const res = await toggleCouponActive(id);
    if (res.success) {
      toast.success("Coupon status toggled.");
      await loadCoupons();
    } else {
      toast.error(res.error || "Failed to toggle coupon.");
    }
  };

  const handleDelete = async (id: string, code: string) => {
    const res = await deleteCoupon(id);
    if (res.success) {
      toast.info(`Deleted coupon ${code}`);
      await loadCoupons();
    } else {
      toast.error(res.error || "Failed to delete coupon.");
    }
  };

  return (
    <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold text-[var(--text-primary)] flex items-center gap-2.5">
              <Tag className="w-6 h-6 text-[var(--primary)]" />
              <span>Promotional Coupons &amp; Discounts</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
              Create discount promo codes for flash campaigns and customer savings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={loadCoupons}
              variant="outline"
              size="sm"
              className="gap-1.5 cursor-pointer"
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </Button>
            <Button
              onClick={() => setShowAddModal(true)}
              variant="primary"
              size="sm"
              className="gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Coupon</span>
            </Button>
          </div>
        </div>

        {/* Coupons Table */}
        <div className="bg-[var(--surface-container-lowest)] rounded-xl border border-[var(--outline-variant)] overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)] flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[var(--primary)]" />
              <span>Loading coupons from database...</span>
            </div>
          ) : coupons.length === 0 ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)]">
              No promotional coupons created yet. Click &quot;Create Coupon&quot; to add one.
            </div>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-[var(--text-muted)] font-semibold uppercase tracking-wider text-[11px]">
                  <th className="p-4">Coupon Code</th>
                  <th className="p-4">Discount Type</th>
                  <th className="p-4">Benefit</th>
                  <th className="p-4">Min. Spend</th>
                  <th className="p-4">Usage</th>
                  <th className="p-4">Active Status</th>
                  <th className="p-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--surface-container)]">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--surface-container-low)] transition-colors">
                    <td className="p-4">
                      <span className="font-mono font-bold text-sm text-[var(--primary)] bg-[var(--surface-variant)] px-2.5 py-1 rounded-lg">
                        {c.code}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-[var(--text-muted)]">
                      {c.type.replace(/_/g, " ")}
                    </td>
                    <td className="p-4 font-semibold text-sm text-[var(--text-primary)] tabular-nums">
                      {c.type === "PERCENTAGE"
                        ? `${c.value}% OFF`
                        : c.type === "FREE_SHIPPING"
                        ? "FREE DELIVERY"
                        : formatPrice(c.value) + " OFF"}
                    </td>
                    <td className="p-4 font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {formatPrice(c.minSpend)}
                    </td>
                    <td className="p-4 text-[var(--text-muted)] font-mono text-[11px] tabular-nums">
                      {c.usageCount} / {c.usageLimit}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggle(c.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          c.active
                            ? "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
                            : "bg-[var(--surface-container)] text-[var(--text-muted)]"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${c.active ? "bg-[var(--secondary)]" : "bg-[var(--outline)]"}`} />
                        <span>{c.active ? "Active" : "Disabled"}</span>
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(c.id, c.code)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                        title="Delete coupon"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>

        {/* Add Coupon Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setShowAddModal(false)} />

            <div className="relative w-full max-w-md bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 z-10">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--surface-container)]">
                <h3 className="font-headline font-semibold text-lg text-[var(--text-primary)]">
                  Create Promotional Coupon
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--text-primary)]">Coupon Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SUMMER15"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-xs font-mono font-bold uppercase focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[var(--text-primary)]">Discount Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full h-11 px-3 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-xs font-semibold focus:outline-none focus:border-[var(--primary)]"
                  >
                    <option value="PERCENTAGE">Percentage (% Off)</option>
                    <option value="FIXED_AMOUNT">Fixed Amount (৳ Off)</option>
                    <option value="FREE_SHIPPING">Free Shipping</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--text-primary)]">
                      Value ({newType === "PERCENTAGE" ? "%" : "৳"})
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newValue}
                      onChange={(e) => setNewValue(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-xs font-semibold focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--text-primary)]">Min. Order Spend (৳)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={newMinSpend}
                      onChange={(e) => setNewMinSpend(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-xs font-semibold focus:outline-none focus:border-[var(--primary)]"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-2">
                  <Button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    variant="primary"
                    size="sm"
                    className="cursor-pointer"
                  >
                    {isSubmitting ? "Creating..." : "Save Coupon"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
  );
}
