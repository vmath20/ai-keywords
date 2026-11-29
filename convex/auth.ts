import { vGoogleProfile, setupGoogle } from "@convex-dev/auth/methods/google/server";
import { setupConvexAuth } from "@convex-dev/auth/server";
import { components, internal } from "./_generated/api";

const auth = setupConvexAuth({ component: components.auth });

export const { signOut, refreshSession, isAuthenticated } = auth;

const origins = [
  "http://localhost:3000",
  "https://ai-keywords-mu.vercel.app",
];
if (process.env.SITE_URL && !origins.includes(process.env.SITE_URL)) {
  origins.push(process.env.SITE_URL);
}

export const { startSignInWithGoogle, completeSignInWithGoogle } = setupGoogle(
  auth,
  {
    component: components.authGoogle,
    allowedRedirectOrigins: origins,
  },
).attachUserCallbacks({
  createUser: internal.users.createFromGoogle,
});
