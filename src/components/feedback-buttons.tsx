"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/firebase";
import { cn } from "@/lib/utils";

export function FeedbackButtons({ id, initial }: { id: string; initial: boolean | null }) {
  const [value, setValue] = useState(initial);

  const send = async (correct: boolean) => {
    const next = value === correct ? null : correct;
    const previous = value;
    setValue(next);
    const res = await apiFetch(`/api/classifications/${id}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correct: next }),
    });
    if (!res.ok) {
      setValue(previous);
      toast.error("Couldn't save feedback.");
    }
  };

  return (
    <div className="flex shrink-0 items-center gap-1">
      <span className="mr-1 hidden text-xs text-muted-foreground sm:inline">Correct?</span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Correct"
        aria-pressed={value === true}
        onClick={() => send(true)}
        className={cn(value === true && "bg-emerald-500/10 text-emerald-600 hover:text-emerald-600 dark:text-emerald-400")}
      >
        <ThumbsUp />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Wrong"
        aria-pressed={value === false}
        onClick={() => send(false)}
        className={cn(value === false && "bg-destructive/10 text-destructive hover:text-destructive")}
      >
        <ThumbsDown />
      </Button>
    </div>
  );
}
