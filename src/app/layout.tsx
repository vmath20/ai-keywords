import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AuthShell } from "@/components/auth-shell";
import "./globals.css";
import "./studio.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Keyword Ninja",
  description:
    "Paste a domain and get three pages to edit, the query each one should win, and the page already ahead of it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-white font-sans text-[#171717]">
        {process.env.NEXT_PUBLIC_CONVEX_URL ? (
          <Suspense fallback={<div className="home" />}>
            <AuthShell>{children}</AuthShell>
          </Suspense>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
