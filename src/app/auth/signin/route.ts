import { authServer } from "@/lib/auth-server";

export const POST =
  authServer?.convexProxyHandler ??
  (async () => new Response("Convex is not configured.", { status: 503 }));
