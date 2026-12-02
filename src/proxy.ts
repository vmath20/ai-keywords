import { NextResponse, type NextRequest } from "next/server";
import { authNext } from "@/lib/auth-server";
import { siteOrigin } from "@/lib/pending-site";

export async function proxy(request: NextRequest) {
  const auth = authNext;
  if (!auth) return NextResponse.next();
  return auth.convexAuthNextjsProxy(async (incoming, ctx) => {
    const path = incoming.nextUrl.pathname;
    const params = incoming.nextUrl.searchParams;
    if (path === "/reddit/glossary" || path.startsWith("/reddit/glossary/")) {
      return auth.nextjsProxyRedirect(incoming, `/glossary${path.slice("/reddit/glossary".length)}`);
    }
    // The OAuth return carries the one-time code. Let the page redeem it
    // before treating the visitor as signed out.
    if (params.has("convexAuthCode") || params.has("convexAuthError")) return;
    const retired = path.startsWith("/onboard") || path.startsWith("/prompts") || path.startsWith("/dashboard") || path.startsWith("/keywords");
    if (path.startsWith("/reddit") || retired) {
      if (!(await ctx.isAuthenticated())) {
        let next = "/reddit";
        if (path.startsWith("/reddit")) {
          next = path;
          const domain = params.get("domain");
          const run = params.get("run");
          if (path === "/reddit" && domain) {
            try {
              next = `/reddit?domain=${encodeURIComponent(siteOrigin(domain).domain)}`;
            } catch {
              next = "/reddit";
            }
          } else if (path === "/reddit" && run && /^[A-Za-z0-9]+$/.test(run)) {
            next = `/reddit?run=${encodeURIComponent(run)}`;
          }
        }
        return auth.nextjsProxyRedirect(incoming, `/login?next=${encodeURIComponent(next)}`);
      }
      if (retired) return auth.nextjsProxyRedirect(incoming, "/reddit");
    }
  })(request);
}

export const config = {
  matcher: ["/reddit", "/reddit/:path*", "/keywords", "/keywords/:path*", "/onboard/:path*", "/prompts/:path*", "/dashboard", "/dashboard/:path*"],
};
