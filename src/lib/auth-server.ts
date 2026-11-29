import { setupConvexAuthServer, type ExposedSignInFn } from "@convex-dev/auth/ssr";
import { setupConvexAuthNextjs } from "@convex-dev/auth/ssr/nextjs";
import { api } from "../../convex/_generated/api";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

export const authServer = convexUrl
  ? setupConvexAuthServer({
      convexUrl,
      refreshSession: api.auth.refreshSession,
      signOut: api.auth.signOut,
      signIn: [
        api.auth.startSignInWithGoogle,
        api.auth.completeSignInWithGoogle,
      ] as ExposedSignInFn[],
      cookieOptions: { secure: process.env.NODE_ENV === "production" },
    })
  : null;

export const authNext = convexUrl
  ? setupConvexAuthNextjs({
      convexUrl,
      refreshSession: api.auth.refreshSession,
      isAuthenticated: api.auth.isAuthenticated,
    })
  : null;
