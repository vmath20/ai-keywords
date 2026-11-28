"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RefreshVisibilityButton() {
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
          await fetch("/api/research/visibility", { method: "POST" });
          router.refresh();
        });
      }}
    >
      {pending ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : (
        <RefreshCw className="size-4" />
      )}
      Refresh visibility
    </Button>
  );
}
