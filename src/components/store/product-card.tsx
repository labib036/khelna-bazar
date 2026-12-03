"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ToyProduct } from "@/types/store";
import { formatPrice, calculateDiscountPercentage } from "@/lib/utils";
import { formatProductAgeLabel } from "@/lib/age-filters";
import { useCartStore } from "@/lib/cart-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { Dialog } from "@/components/ui/dialog";
import {
  Heart,
  ShoppingBag,
  Check,
  Eye,
  ShieldCheck,
} from "lucide-react";

export interface ProductCardProps {
  product: ToyProduct;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { t, locale } = useLanguage();
  const isBn = locale === "bn";
  const { items, addItem, updateQuantity, removeItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const [isHovered, setIsHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [showQuickView, setShowQuickView] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const cartItem = items.find((i) => i.productId === product.id);
  const inWishlist = isInWishlist(product.id);
  const discountPercent = calculateDiscountPercentage(product.basePrice, product.comparePrice);

  const ageLabel = formatProductAgeLabel(product.minAgeMonths, product.maxAgeMonths);
  const safetyTag =
    product.material ||
    (product.isFeatured ? "Bestseller" : !product.chokingHazard ? "Non-toxic verified" : "Original Toy");
  const isGoldBadge = product.isFeatured || discountPercent > 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    const selectedVariant = product.variants?.[0] || {
      id: "var-default",
      sku: "SKU-DEF",
      title: "Standard",
      price: product.basePrice,
      comparePrice: product.comparePrice,
      stock: product.stock,
    };

    addItem({
      id: `${product.id}-${selectedVariant.id}`,
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      title: selectedVariant.title,
      price: selectedVariant.price,
      comparePrice: selectedVariant.comparePrice,
      image: product.images?.[0] || "/images/toy-placeholder.svg",
      sku: selectedVariant.sku,
      maxStock: selectedVariant.stock !== undefined ? selectedVariant.stock : product.stock,
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1000);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 500);

    toggleWishlist({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.basePrice,
      comparePrice: product.comparePrice,
      image: product.images?.[0] || "/images/toy-placeholder.svg",
      ratingAvg: product.ratingAvg,
      ratingCount: product.ratingCount,
    });
  };

  return (
    <>
      <article className="group rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] p-3 sm:p-4 flex flex-col justify-between gap-3 transition-shadow duration-[120ms] hover:shadow-md h-full"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex flex-col gap-2.5">
          {/* Square Image Frame */}
          <div className="relative rounded-lg bg-[var(--surface-container-low)] overflow-hidden aspect-square">
            <Link href={`/p/${product.slug}`} className="block w-full h-full">
              <Image
                src={
                  isHovered && product.images?.[1]
                    ? product.images[1]
                    : product.images?.[0] || "/images/toy-placeholder.svg"
                }
                alt={product.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 28vw"
                priority={priority}
                loading={priority ? "eager" : undefined}
                className={`object-cover photo-micro-zoom ${
                  isOutOfStock ? "grayscale opacity-65" : ""
                }`}
              />
            </Link>

            {/* Top Left Safety / Promotion Badge */}
            <span
              className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                isOutOfStock
                  ? "bg-[var(--surface-container-high)] text-[var(--text-primary)]"
                  : isGoldBadge
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
              }`}
            >
              {isOutOfStock
                ? t("outOfStock")
                : discountPercent > 0
                ? `-${discountPercent}% OFF`
                : safetyTag}
            </span>

            {/* Top Right Actions (Wishlist + Quick View) */}
            <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                className={`w-8 h-8 rounded-full flex items-center justify-center border border-[var(--outline-variant)] transition-colors duration-[120ms] cursor-pointer ${
                  inWishlist
                    ? "bg-[var(--surface-variant)] text-[var(--primary)]"
                    : "bg-[var(--surface-container-lowest)]/90 text-[var(--text-muted)] hover:text-[var(--primary)]"
                } ${heartBurst ? "animate-heart-burst" : ""}`}
              >
                <Heart className={`w-4 h-4 ${inWishlist ? "fill-current" : ""}`} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowQuickView(true);
                }}
                aria-label="Quick view toy details"
                className="hidden sm:flex w-8 h-8 rounded-full bg-[var(--surface-container-lowest)]/90 border border-[var(--outline-variant)] text-[var(--text-muted)] hover:text-[var(--primary)] items-center justify-center transition-opacity duration-[120ms] cursor-pointer opacity-0 group-hover:opacity-100"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card Text Block */}
          <header className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[var(--secondary)] truncate">
              {ageLabel}
              {product.category ? ` · ${product.category}` : ""}
            </span>
            <Link href={`/p/${product.slug}`} className="hover:text-[var(--primary)] transition-colors">
              <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] line-clamp-2 leading-snug">
                {product.name}
              </h3>
            </Link>
            {product.shortDesc ? (
              <p className="hidden sm:line-clamp-2 text-sm text-[var(--text-muted)] leading-snug">
                {product.shortDesc}
              </p>
            ) : null}
          </header>
        </div>

        {/* Footer: Tabular BDT Price + Add to bag pill */}
        <footer className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-[var(--surface-container)]">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono font-semibold text-base text-[var(--text-primary)] tabular-nums">
              {formatPrice(product.basePrice)}
            </span>
            {product.comparePrice && product.comparePrice > product.basePrice && (
              <span className="font-mono text-xs text-[var(--outline)] line-through tabular-nums">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled
              className="w-full sm:w-auto text-xs"
            >
              {t("outOfStock")}
            </Button>
          ) : cartItem ? (
            <div className="w-full sm:w-auto">
              <QuantityStepper
                value={cartItem.quantity}
                max={product.stock}
                onChange={(newQty) => {
                  const diff = newQty - cartItem.quantity;
                  if (newQty <= 0) {
                    removeItem(cartItem.id);
                  } else {
                    updateQuantity(cartItem.id, diff);
                  }
                }}
                size="sm"
                className="w-full sm:w-auto justify-between"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-4 py-2 text-xs font-semibold transition-colors duration-[120ms] hover:bg-[var(--primary-container)] cursor-pointer w-full sm:w-auto"
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isBn ? "যোগ হয়েছে!" : "Added!"}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isBn ? "ব্যাগে যোগ করুন" : "Add to bag"}</span>
                </>
              )}
            </button>
          )}
        </footer>
      </article>

      {/* Quick View Modal */}
      <Dialog
        isOpen={showQuickView}
        onClose={() => setShowQuickView(false)}
        title={product.name}
        description={`${product.brand} · ${ageLabel}`}
        maxWidth="2xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="relative aspect-square rounded-xl overflow-hidden bg-[var(--surface-container-low)] border border-[var(--outline-variant)]">
            <Image
              src={product.images?.[0] || "/images/toy-placeholder.svg"}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>

          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                  {formatPrice(product.basePrice)}
                </span>
                {product.comparePrice && product.comparePrice > product.basePrice && (
                  <span className="font-mono text-sm text-[var(--outline)] line-through tabular-nums">
                    {formatPrice(product.comparePrice)}
                  </span>
                )}
              </div>

              <p className="text-sm text-[var(--text-muted)] line-clamp-4 leading-relaxed">
                {product.shortDesc || "Parent-approved toy tested for quality and safe play."}
              </p>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Inspect at Delivery
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--surface-container-low)] text-[var(--text-primary)] font-semibold border border-[var(--outline-variant)]">
                  Stock: {product.stock} units
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--surface-container)] space-y-2.5">
              <Button
                type="button"
                onClick={(e) => {
                  handleAddToCart(e);
                  setShowQuickView(false);
                }}
                disabled={isOutOfStock}
                variant="primary"
                size="md"
                className="w-full"
              >
                {isOutOfStock ? t("outOfStock") : isBn ? "ব্যাগে যোগ করুন" : "Add to bag"}
              </Button>

              <Link
                href={`/p/${product.slug}`}
                onClick={() => setShowQuickView(false)}
                className="block text-center text-xs font-semibold text-[var(--primary)] hover:underline pt-1"
              >
                View Full Product Details &rarr;
              </Link>
            </div>
          </div>
        </div>
      </Dialog>
    </>
  );
}
