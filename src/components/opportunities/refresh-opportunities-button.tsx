"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RefreshOpportunitiesButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      className="gap-2"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await fetch("/api/research/opportunities", { method: "POST" });
          router.refresh();
        });
      }}
    >
      {pending ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : (
        <Sparkles className="size-4" />
      )}
      Rescore opportunities
    </Button>
  );
}
