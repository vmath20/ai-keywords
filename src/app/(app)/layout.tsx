import { Suspense } from "react";
import { connection } from "next/server";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MockBanner } from "@/components/layout/mock-banner";
import { getBrand } from "@/lib/data";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <MockBanner />
      <div className="flex min-h-0 flex-1">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<div className="h-16 border-b border-border" />}>
            <BrandHeader />
          </Suspense>
          <main className="mx-auto w-full max-w-[1440px] flex-1 overflow-auto px-8 py-8">
            <Suspense
              fallback={
                <p className="text-sm text-muted-foreground">Loading research</p>
              }
            >
              {children}
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}

async function BrandHeader() {
  await connection();
  const brand = await getBrand();
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-background px-8">
      <p className="text-sm font-medium text-foreground">{brand.name}</p>
      <p className="max-w-md truncate text-right text-sm text-muted-foreground">
        {brand.website || brand.topic}
      </p>
    </header>
  );
}
