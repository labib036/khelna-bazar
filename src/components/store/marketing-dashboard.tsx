"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Gift,
  ShieldCheck,
  Truck,
  RotateCcw,
  Users,
  ArrowRight,
  UserCheck,
  CheckCircle2,
  Clock,
  HeartHandshake,
} from "lucide-react";

export function MarketingDashboard() {
  const { data: session } = useSession();
  const user = session?.user;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-2xl overflow-hidden bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] shadow-xs p-6 sm:p-8 lg:p-10">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Official KhelnaBazar Member Gateway</span>
            </div>

            {mounted && user ? (
              <div className="space-y-2">
                <h2 className="font-headline text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  Welcome back, <span className="text-[var(--primary)]">{user.name}</span>!
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  Enjoy reliable Cash on Delivery across Bangladesh and inspect your parcel before paying.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link href={user.role === "ADMIN" || user.role === "STAFF" || user.role === "SUPER_ADMIN" ? "/admin/dashboard" : "/dashboard"}>
                    <Button variant="primary" size="md" className="text-xs">
                      <span>{user.role === "ADMIN" || user.role === "STAFF" || user.role === "SUPER_ADMIN" ? "Open Storefront CMS" : "Go to My Dashboard"}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                  <Link href="/deals">
                    <Button variant="outline" size="md" className="text-xs">
                      View Flash Deals
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <h2 className="font-headline text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                  New to KhelnaBazar? Explore &amp; Claim <span className="text-[var(--primary)]">100 Welcome Points</span>!
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  Browse safe, age-appropriate toys with <strong>Cash on Delivery</strong> available. Check your parcel at your doorstep before accepting.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link href="/register">
                    <Button variant="primary" size="lg" className="text-xs sm:text-sm flex items-center gap-2">
                      <Gift className="w-4 h-4" />
                      <span>Create Account &bull; Claim 100 Points</span>
                      <ArrowRight className="w-4 h-4 ml-0.5" />
                    </Button>
                  </Link>

                  <Link href="/login">
                    <Button variant="outline" size="lg" className="text-xs sm:text-sm">
                      <span>Already a Member? Sign In</span>
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:w-[420px] shrink-0">
            <div className="p-4 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] space-y-1">
              <div className="w-8 h-8 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] flex items-center justify-center mb-2">
                <Truck className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm text-[var(--text-primary)] block">
                Cash on Delivery
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-tight">Pay only at your doorstep nationwide.</p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] space-y-1">
              <div className="w-8 h-8 rounded-full bg-[var(--surface-variant)] text-[var(--primary)] flex items-center justify-center mb-2">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm text-[var(--text-primary)] block">
                Inspect First
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-tight">Check your toy at delivery before accepting.</p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] space-y-1">
              <div className="w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center mb-2">
                <RotateCcw className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm text-[var(--text-primary)] block">
                Defective? Refund
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-tight">Full refund for defectives reported at delivery.</p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline-variant)] space-y-1">
              <div className="w-8 h-8 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] flex items-center justify-center mb-2">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <span className="font-semibold text-sm text-[var(--text-primary)] block">
                Order Support
              </span>
              <p className="text-xs text-[var(--text-muted)] leading-tight">Call or WhatsApp 01712-039707.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
