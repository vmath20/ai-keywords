import { authServer } from "@/lib/auth-server";

export const POST =
  authServer?.refreshHandler ??
  (async () => new Response("Convex is not configured.", { status: 503 }));
