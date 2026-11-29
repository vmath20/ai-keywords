import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { AuthShell } from "@/components/auth-shell";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "AI Keywords",
  description:
    "Paste a website. We read the company and draft the questions buyers ask AI assistants.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#070708] font-sans text-white">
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
