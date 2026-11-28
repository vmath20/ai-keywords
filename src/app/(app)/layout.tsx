import { connection } from "next/server";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MockBanner } from "@/components/layout/mock-banner";
import { getBrand } from "@/lib/data";

// Research session is request-time (file/memory store), not Instant UI.
export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const brand = await getBrand();

  return (
    <div className="flex min-h-screen flex-col">
      <MockBanner />
      <div className="flex min-h-0 flex-1">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-border/70 bg-card/50 px-6 py-4 backdrop-blur-sm">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Workspace
              </p>
              <p className="font-heading text-xl text-ink">{brand.name}</p>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              <p>{brand.topic}</p>
              <p className="text-xs">{brand.website}</p>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6 md:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
