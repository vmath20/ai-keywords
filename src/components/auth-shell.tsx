import { getFunctionName } from "convex/server";
import { api } from "../../convex/_generated/api";
import { authNext } from "@/lib/auth-server";
import { ConvexClientProvider } from "./convex-client-provider";

export async function AuthShell({ children }: { children: React.ReactNode }) {
  if (!authNext) return children;
  const initialToken = await authNext.convexAuthNextjsAccessToken();
  return (
    <ConvexClientProvider
      initialToken={initialToken}
      isAuthenticatedFunctionName={getFunctionName(api.auth.isAuthenticated)}
    >
      {children}
    </ConvexClientProvider>
  );
}
