import { NextResponse, type NextRequest } from "next/server";
import { authNext } from "@/lib/auth-server";
import { siteOrigin } from "@/lib/pending-site";

const redditPages = new Set(["keywords", "subreddits", "search", "board", "history", "settings"]);

function isRedditPage(path: string) {
  if (path === "/reddit" || path === "/reddit/glossary" || path.startsWith("/reddit/glossary/")) return true;
  const parts = path.split("/").filter(Boolean);
  if (parts[0] !== "reddit") return false;
  const head = parts[1];
  if (!head || !redditPages.has(head)) return false;
  if (parts.length === 2) return true;
  return false;
}

export async function proxy(request: NextRequest) {
  const auth = authNext;
  if (!auth) return NextResponse.next();
  return auth.convexAuthNextjsProxy(async (incoming, ctx) => {
    const path = incoming.nextUrl.pathname;
    const params = incoming.nextUrl.searchParams;
    if (path === "/reddit/glossary" || path.startsWith("/reddit/glossary/")) {
      return auth.nextjsProxyRedirect(incoming, `/glossary${path.slice("/reddit/glossary".length)}`);
    }
    if (path === "/reddit/tools" || path.startsWith("/reddit/tools/")) {
      return auth.nextjsProxyRedirect(incoming, `/tools${path.slice("/reddit/tools".length)}`);
    }
    if (path === "/reddit/blogs" || path.startsWith("/reddit/blogs/")) {
      return auth.nextjsProxyRedirect(incoming, `/blog${path.slice("/reddit/blogs".length)}`);
    }
    // The OAuth return carries the one-time code. Let the page redeem it
    // before treating the visitor as signed out.
    if (params.has("convexAuthCode") || params.has("convexAuthError")) return;
    if (path.startsWith("/reddit") && !isRedditPage(path)) {
      // Rewrite to a path with no page so Next responds with the 404,
      // instead of rendering a matched route that fails while loading.
      const url = incoming.nextUrl.clone();
      url.pathname = "/nope";
      return NextResponse.rewrite(url);
    }
    const retired = path.startsWith("/onboard") || path.startsWith("/prompts") || path.startsWith("/dashboard") || path.startsWith("/keywords");
    if (path.startsWith("/reddit") || retired) {
      let signedIn = false;
      try {
        signedIn = await ctx.isAuthenticated();
      } catch {
        signedIn = false;
      }
      if (!signedIn) {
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
