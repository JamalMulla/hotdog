"use client";

import { useEffect, useState } from "react";
import { Camera, ImageUp, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/components/settings";
import { resizeImage } from "@/lib/resize";
import { cn } from "@/lib/utils";

type Result = { hotdog: boolean; confidence: number; model: string; latencyMs: number };
type Item = { id: string; name: string; preview: string; result?: Result; error?: string };

export default function ClassifyPage() {
  const { settings } = useSettings();
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);

  const patch = (id: string, change: Partial<Item>) =>
    setItems((all) => all.map((item) => (item.id === id ? { ...item, ...change } : item)));

  const classifyOne = async (file: File) => {
    const id = crypto.randomUUID();
    setItems((all) => [{ id, name: file.name, preview: URL.createObjectURL(file) }, ...all]);
    try {
      const form = new FormData();
      form.set("image", await resizeImage(file));
      form.set("model", settings.model);
      form.set("zdr", String(settings.zdr));
      const res = await fetch("/api/classify", { method: "POST", body: form });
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
      <PageHeader title="Classify" description="Upload one or more images to find out whether they contain a hot dog." />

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

      {items.length > 0 && (
        <ul className="mt-6 divide-y rounded-lg border">
          {items.map((item) => (
            <ResultRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </>
  );
}

function ResultRow({ item }: { item: Item }) {
  const { findModel } = useSettings();
  const { result, error } = item;
  return (
    <li className="flex items-center gap-4 p-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
      <img src={item.preview} alt="" className="size-16 shrink-0 rounded-md object-cover sm:size-20" />
      <div className="min-w-0 flex-1">
        {result ? (
          <div className={cn("text-xl font-semibold sm:text-2xl", result.hotdog ? "text-emerald-600" : "text-foreground")}>
            {result.hotdog ? "Hot Dog" : "Not Hot Dog"}
          </div>
        ) : error ? (
          <div className="text-sm font-medium text-destructive">{error}</div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Analysing…
          </div>
        )}
        <div className="truncate text-xs text-muted-foreground">
          {item.name}
          {result &&
            ` · ${Math.round(result.confidence * 100)}% confidence · ${findModel(result.model)?.name} · ${(result.latencyMs / 1000).toFixed(1)}s`}
        </div>
      </div>
    </li>
  );
}
