import { getFunctionName } from "convex/server";
import { api } from "../../convex/_generated/api";
import { authNext } from "@/lib/auth-server";
import { ConvexClientProvider } from "./convex-client-provider";

export async function AuthShell({ children }: { children: React.ReactNode }) {
  if (!authNext) return children;
  let initialToken: string | null = null;
  try {
    initialToken = (await authNext.convexAuthNextjsAccessToken()) ?? null;
  } catch {
    initialToken = null;
  }
  return (
    <ConvexClientProvider
      initialToken={initialToken}
      isAuthenticatedFunctionName={getFunctionName(api.auth.isAuthenticated)}
    >
      {children}
    </ConvexClientProvider>
  );
}
