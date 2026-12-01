"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, ImageUp } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ResultRow } from "@/components/result-row";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/components/settings";
import { resizeImage } from "@/lib/resize";
import { apiFetch } from "@/lib/firebase";
import { formatCost } from "@/lib/format";
import type { Classification } from "@/lib/types";
import { cn } from "@/lib/utils";

type Result = { id: string; hotdog: boolean; confidence: number; model: string; latencyMs: number; costUsd: number | null };
type Item = { id: string; name: string; preview: string; result?: Result; error?: string };

export default function ClassifyPage() {
  const { settings, findModel } = useSettings();
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const [recent, setRecent] = useState<Classification[]>([]);

  useEffect(() => {
    apiFetch("/api/history?mine=1&limit=10")
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((page) => setRecent(page.items));
  }, []);

  const patch = (id: string, change: Partial<Item>) =>
    setItems((all) => all.map((item) => (item.id === id ? { ...item, ...change } : item)));

  const classifyOne = async (file: File) => {
    const id = crypto.randomUUID();
    setItems((all) => [{ id, name: file.name, preview: URL.createObjectURL(file) }, ...all]);
    try {
      const form = new FormData();
      form.set("image", await resizeImage(file));
      const res = await apiFetch("/api/classify", { method: "POST", body: form });
      // Rate limiting happens in Vercel's firewall, which doesn't reply with JSON.
      if (res.status === 429) throw new Error("Too many requests. Wait a minute and try again.");
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      patch(id, { result: body });
    } catch (error) {
      patch(id, { error: error instanceof Error ? error.message : "Something went wrong." });
    }
  };

  const handleFiles = (files: FileList | File[]) => {
    for (const file of files) if (file.type.startsWith("image/") || file.name.match(/\.hei[cf]$/i)) classifyOne(file);
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files);
    e.target.value = "";
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => e.clipboardData && handleFiles(e.clipboardData.files);
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  return (
    <>
      <PageHeader
        title="Classify"
        description={`Upload one or more images to find out whether they contain a hotdog. Using ${findModel(settings.model)?.name ?? settings.model}${settings.zdr ? " with zero data retention" : ""}.`}
      />

      {/* Android only offers the camera for a capture input, and capture inputs take a single photo. */}
      <Button asChild size="lg" className="mb-3 w-full md:hidden">
        <label>
          <Camera /> Take photo
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={onPick} />
        </label>
      </Button>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-12 text-center transition-colors hover:bg-muted/50",
          dragging && "border-primary bg-muted/50",
        )}
      >
        <ImageUp className="size-6 text-muted-foreground" />
        <div className="text-sm font-medium">
          <span className="md:hidden">Choose images from your library</span>
          <span className="hidden md:inline">Drop images here, paste, or click to browse</span>
        </div>
        <div className="text-xs text-muted-foreground">JPEG, PNG, WebP or HEIC · multiple files supported</div>
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={onPick}
        />
      </label>

      {(items.length > 0 || recent.length > 0) && (
        <section className="mt-8">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-medium text-muted-foreground">Your recent classifications</h2>
            <Link href="/history" className="text-xs text-muted-foreground hover:text-foreground hover:underline">
              View all
            </Link>
          </div>
          <ul className="divide-y rounded-lg border">
            {items.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
            {recent
              .filter((r) => !items.some((item) => item.result?.id === r.id))
              .map((r) => (
                <RecentRow key={r.id} item={r} />
              ))}
          </ul>
        </section>
      )}
    </>
  );
}

function RecentRow({ item }: { item: Classification }) {
  const { findModel } = useSettings();
  return (
    <ResultRow
      imageUrl={item.imageUrl}
      hotdog={item.hotdog}
      details={[
        new Date(item.createdAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
        `${Math.round(item.confidence * 100)}% confidence`,
        findModel(item.model)?.name ?? item.model,
        formatCost(item.costUsd),
      ].join(" · ")}
      feedback={{ id: item.id, initial: item.feedback }}
    />
  );
}

function ItemRow({ item }: { item: Item }) {
  const { findModel } = useSettings();
  const { result } = item;
  return (
    <ResultRow
      imageUrl={item.preview}
      hotdog={result?.hotdog}
      error={item.error}
      details={
        result
          ? `${Math.round(result.confidence * 100)}% confidence · ${findModel(result.model)?.name ?? result.model} · ${(result.latencyMs / 1000).toFixed(1)}s · ${formatCost(result.costUsd)}`
          : item.name
      }
      feedback={result && { id: result.id, initial: null }}
    />
  );
}
