import { NextResponse, type NextRequest } from "next/server";
import { authNext } from "@/lib/auth-server";

export async function proxy(request: NextRequest) {
  const auth = authNext;
  if (!auth) return NextResponse.next();
  return auth.convexAuthNextjsProxy(async (incoming, ctx) => {
    const path = incoming.nextUrl.pathname;
    const params = incoming.nextUrl.searchParams;
    // The OAuth return carries the one-time code. Let the page redeem it
    // before treating the visitor as signed out.
    if (params.has("convexAuthCode") || params.has("convexAuthError")) return;
    const guarded = path.startsWith("/onboard") || path.startsWith("/prompts") || path.startsWith("/dashboard");
    if (guarded && !(await ctx.isAuthenticated())) {
      const next = `${path}${incoming.nextUrl.search}`;
      return auth.nextjsProxyRedirect(
        incoming,
        `/login?next=${encodeURIComponent(next)}`,
      );
    }
  })(request);
}

export const config = {
  matcher: ["/onboard/:path*", "/prompts/:path*", "/dashboard", "/dashboard/:path*"],
};
