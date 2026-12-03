"use client";

import { useState, useEffect } from "react";
import { getAdminProducts, updateVariantStock } from "@/server/actions/product-actions";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Layers, Plus, Minus, AlertTriangle, CheckCircle, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface InventoryItem {
  id: string;
  productId: string;
  name: string;
  sku: string;
  title: string;
  price: number;
  stock: number;
}

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let mounted = true;
    getAdminProducts().then((res) => {
      if (mounted) {
        const flattened = res.products.flatMap((p) =>
          p.variants.map((v) => ({
            id: v.id,
            productId: p.id,
            name: p.name,
            sku: v.sku,
            title: v.title,
            price: v.price,
            stock: v.stock,
          }))
        );
        setItems(flattened);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleAdjust = async (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, stock: Math.max(0, i.stock + delta) } : i))
    );
    try {
      const res = await updateVariantStock(id, delta);
      if (!res.success) {
        // Rollback optimistic update
        setItems((prev) =>
          prev.map((i) => (i.id === id ? { ...i, stock: Math.max(0, i.stock - delta) } : i))
        );
        toast.error(res.error || "Failed to update stock in database");
        return;
      }
      toast.success(`Inventory updated (${delta > 0 ? `+${delta}` : delta})`);
    } catch {
      // Rollback optimistic update
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, stock: Math.max(0, i.stock - delta) } : i))
      );
      toast.error("Failed to update stock in database");
    }
  };

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Warehouse Inventory &amp; Stock Levels
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Real-time SKU stock tracking, quick restock adjustments, and low inventory alerts.
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-[var(--surface-container-lowest)] p-5 rounded-xl border border-[var(--outline-variant)]">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[var(--outline)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by SKU or toy name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-[var(--outline-variant)] text-xs focus:outline-none focus:border-[var(--primary)] bg-[var(--surface-container-low)]"
            />
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-[var(--surface-container-lowest)] rounded-xl border border-[var(--outline-variant)] overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[var(--outline-variant)] bg-[var(--surface-container-low)] text-[var(--text-muted)] font-semibold uppercase tracking-wider text-[11px]">
                <th className="p-4">SKU</th>
                <th className="p-4">Toy Title &amp; Edition</th>
                <th className="p-4">Unit Price (৳)</th>
                <th className="p-4">Current Stock</th>
                <th className="p-4">Health Status</th>
                <th className="p-4 text-right">Adjust Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--surface-container)]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[var(--text-muted)]">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[var(--primary)]" />
                    <span>Loading inventory stock...</span>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[var(--text-muted)]">
                    No inventory SKUs found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--surface-container-low)] transition-colors">
                    <td className="p-4 font-mono font-bold text-[var(--primary)] text-xs">{item.sku}</td>
                    <td className="p-4">
                      <span className="font-semibold text-[var(--text-primary)] block line-clamp-1">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">{item.title}</span>
                    </td>
                    <td className="p-4 font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {formatPrice(item.price)}
                    </td>
                    <td className="p-4 font-semibold text-sm text-[var(--text-primary)] tabular-nums">
                      {item.stock} units
                    </td>
                    <td className="p-4">
                      {item.stock > 10 ? (
                        <span className="text-[var(--secondary)] font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Healthy
                        </span>
                      ) : item.stock > 0 ? (
                        <span className="text-[var(--accent)] font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> Low Stock
                        </span>
                      ) : (
                        <span className="text-[var(--danger)] font-semibold">Out of Stock</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5 bg-[var(--surface-container-low)] p-1.5 rounded-xl border border-[var(--outline-variant)]">
                        <button
                          onClick={() => handleAdjust(item.id, -1)}
                          className="w-7 h-7 rounded-lg bg-[var(--surface-container-lowest)] text-[var(--text-primary)] flex items-center justify-center hover:bg-[var(--surface-container)] cursor-pointer"
                          title="-1 Unit"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleAdjust(item.id, +5)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--surface-container-lowest)] text-[var(--text-primary)] font-semibold text-xs hover:bg-[var(--surface-container)] cursor-pointer"
                          title="+5 Restock"
                        >
                          +5
                        </button>
                        <button
                          onClick={() => handleAdjust(item.id, +20)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--primary)] text-[var(--on-primary)] font-semibold text-xs hover:bg-[var(--primary-container)] cursor-pointer"
                          title="+20 Batch Restock"
                        >
                          +20
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
  );
}
