"use client";

import Link from "next/link";
import { Shield, ArrowRight } from "lucide-react";
import { useSession } from "next-auth/react";

export function AdminPreviewBanner() {
  const sessionResult = useSession();
  const user = sessionResult?.data?.user;
  const isPrivileged =
    user?.role === "STAFF" || user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  if (!isPrivileged) return null;

  return (
    <aside
      aria-label="Admin Storefront Preview Bar"
      className="bg-[#101413] text-[#DFE3E1] px-4 py-2 text-xs font-medium flex items-center justify-between border-b border-[#5B4041] z-50"
    >
      <div className="flex items-center gap-2 min-w-0">
        <Shield className="w-4 h-4 text-[#F59E0B] shrink-0" />
        <span className="truncate">
          <strong className="text-white">Storefront Preview:</strong> Signed in as{" "}
          <span className="text-[#97F5CC] font-semibold uppercase">{user.role}</span> (
          {user.name || user.email}).
        </span>
      </div>
      <Link
        href="/admin/dashboard"
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#95002A] hover:bg-[#BE123C] text-white font-semibold text-xs transition-colors shrink-0 ml-3"
      >
        <span>Storefront CMS</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </aside>
  );
}
