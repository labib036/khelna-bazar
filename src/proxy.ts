import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

function buildRedirectUrl(path: string, req: any): URL {
  const forwardedHost = req.headers?.get?.("x-forwarded-host");
  const host = forwardedHost || req.headers?.get?.("host");
  if (host) {
    const forwardedProto = req.headers?.get?.("x-forwarded-proto");
    const proto =
      forwardedProto ||
      (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
    return new URL(path, `${proto}://${host}`);
  }
  return new URL(path, req.nextUrl?.origin || req.url);
}

const authMiddleware = auth((req) => {
  try {
    const { pathname } = req.nextUrl;
    const user = req.auth?.user;
    const isPrivileged = user?.role === "STAFF" || user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
    const isCustomer = user?.role === "CUSTOMER";

  // 0. Block /dev routes in production
  if (pathname.startsWith("/dev")) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.redirect(buildRedirectUrl("/", req));
    }
  }

  // 1. Compatibility Redirect: /account/* -> /dashboard/* (or /admin/dashboard for privileged)
  if (pathname === "/account" || pathname === "/account/") {
    if (isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req), 308);
    }
    return NextResponse.redirect(buildRedirectUrl("/dashboard", req), 308);
  }
  if (pathname.startsWith("/account/")) {
    if (isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req), 308);
    }
    const subpath = pathname.replace(/^\/account\//, "");
    return NextResponse.redirect(buildRedirectUrl(`/dashboard/${subpath}`, req), 308);
  }

  // 2. Compatibility Redirect: /dashboard/user -> /dashboard
  if (pathname === "/dashboard/user" || pathname === "/dashboard/user/") {
    if (isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req), 308);
    }
    return NextResponse.redirect(buildRedirectUrl("/dashboard", req), 308);
  }

  // 2b. Convenience /admin/login -> /admin/dashboard (privileged) or /login?next=/admin/dashboard
  if (pathname === "/admin/login" || pathname === "/admin/login/") {
    if (isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req));
    }
    if (isCustomer) {
      return NextResponse.redirect(buildRedirectUrl("/dashboard", req));
    }
    return NextResponse.redirect(buildRedirectUrl("/login?next=%2Fadmin%2Fdashboard", req));
  }

  // 3. Admin Canonical Redirect: /admin -> /admin/dashboard
  if (pathname === "/admin" || pathname === "/admin/") {
    if (!user) {
      return NextResponse.redirect(buildRedirectUrl("/login?next=%2Fadmin%2Fdashboard", req));
    }
    if (isCustomer) {
      return NextResponse.redirect(buildRedirectUrl("/dashboard", req));
    }
    return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req), 308);
  }

  // 4. Guard /admin/* routes
  if (pathname.startsWith("/admin")) {
    if (!user) {
      const loginUrl = buildRedirectUrl("/login", req);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Role check: Customers can NEVER access admin operations
    if (!isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/dashboard", req));
    }

    // Staff restrictions: STAFF can only access /admin/dashboard and /admin/orders
    if (user.role === "STAFF") {
      const isStaffAllowed =
        pathname === "/admin/dashboard" ||
        pathname.startsWith("/admin/orders");
      if (!isStaffAllowed) {
        return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req));
      }
    }

    // Admin restrictions: ADMIN cannot access Super-Admin staff management or audit logs
    if (user.role === "ADMIN") {
      if (pathname.startsWith("/admin/staff") || pathname.startsWith("/admin/audit-logs")) {
        return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req));
      }
    }
  }

  // 5. Guard /dashboard/* customer routes
  if (pathname.startsWith("/dashboard")) {
    if (!user) {
      const loginUrl = buildRedirectUrl("/login", req);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // If staff/admin lands on customer dashboard, route to their own admin console
    if (isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req));
    }
  }

  // 6. Anti-Admin Ordering Guard: Prevent Staff/Admin from customer checkout & cart
  if (pathname === "/checkout" || pathname.startsWith("/checkout/")) {
    if (isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req));
    }
  }

  if (pathname === "/cart" || pathname.startsWith("/cart/")) {
    if (isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req));
    }
  }

  // 7. Auth Pages: If user is already logged in, redirect them to their respective dashboard
  if (pathname === "/login" || pathname === "/register") {
    if (isPrivileged) {
      return NextResponse.redirect(buildRedirectUrl("/admin/dashboard", req));
    }
    if (isCustomer) {
      return NextResponse.redirect(buildRedirectUrl("/dashboard", req));
    }
  }

    return NextResponse.next();
  } catch (err) {
    console.error("Proxy middleware execution error:", err);
    return NextResponse.next();
  }
});

export const proxy = (req: any, ctx: any) => {
  try {
    return authMiddleware(req, ctx);
  } catch (err) {
    console.error("Proxy wrapper error:", err);
    return NextResponse.next();
  }
};

export default proxy;

export const config = {
  matcher: [
    "/admin/:path*",
    "/admin",
    "/dashboard/:path*",
    "/dashboard",
    "/account/:path*",
    "/account",
    "/checkout/:path*",
    "/checkout",
    "/cart/:path*",
    "/cart",
    "/login",
    "/register",
    "/dev/:path*",
    "/dev",
  ],
};
