"use client";

import type { ReactNode } from "react";
import { ConvexAuthNextjsProvider } from "../../node_modules/@convex-dev/auth/dist/ssr/nextjs/client.js";

export function ConvexClientProvider({
  initialToken,
  isAuthenticatedFunctionName,
  children,
}: {
  initialToken: string | null;
  isAuthenticatedFunctionName: string;
  children: ReactNode;
}) {
  return (
    <ConvexAuthNextjsProvider
      initialToken={initialToken}
      isAuthenticatedFunctionName={isAuthenticatedFunctionName}
    >
      {children}
    </ConvexAuthNextjsProvider>
  );
}
