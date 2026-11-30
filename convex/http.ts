import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

http.route({
  path: "/gsc/callback",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const url = new URL(request.url);
    const site = process.env.SITE_URL || "https://ai-keywords-mu.vercel.app";
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state) return Response.redirect(`${site}/dashboard?gsc=error`, 302);
    const pending = await ctx.runQuery(internal.gsc.readState, { state });
    if (!pending) return Response.redirect(`${site}/dashboard?gsc=error`, 302);
    const redirectUri = `${process.env.CONVEX_SITE_URL}/gsc/callback`;
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.AUTH_GOOGLE_CLIENT_ID ?? "",
        client_secret: process.env.AUTH_GOOGLE_CLIENT_SECRET ?? "",
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenResponse.ok) return Response.redirect(`${site}/dashboard?gsc=error`, 302);
    const token = (await tokenResponse.json()) as { access_token?: string; refresh_token?: string; expires_in?: number };
    if (!token.access_token || !token.refresh_token) return Response.redirect(`${site}/dashboard?gsc=error`, 302);
    const sitesResponse = await fetch("https://www.googleapis.com/webmasters/v3/sites", {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });
    const sites = (await sitesResponse.json()) as { siteEntry?: Array<{ siteUrl?: string }> };
    const project = await ctx.runQuery(internal.gsc.projectDomain, { projectId: pending.projectId });
    const siteUrl = pickSite(sites.siteEntry ?? [], project?.domain ?? "");
    if (!siteUrl) return Response.redirect(`${site}/dashboard?gsc=missing`, 302);
    await ctx.runMutation(internal.gsc.saveConnection, {
      projectId: pending.projectId,
      userId: pending.userId,
      siteUrl,
      refreshToken: token.refresh_token,
      accessToken: token.access_token,
      accessExpiresAt: Date.now() + (token.expires_in ?? 3600) * 1000,
    });
    await ctx.runMutation(internal.gsc.deleteState, { state });
    return Response.redirect(`${site}/dashboard?gsc=connected`, 302);
  }),
});

function pickSite(entries: Array<{ siteUrl?: string }>, domain: string) {
  const host = domain.replace(/^www\./, "").toLowerCase();
  const match = entries.find((entry) => (entry.siteUrl ?? "").toLowerCase().includes(host));
  return match?.siteUrl || entries[0]?.siteUrl || "";
}

export default http;
