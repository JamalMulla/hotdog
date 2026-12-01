"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { ResultRow } from "@/components/result-row";
import { useSession } from "@/components/auth";
import { useSettings } from "@/components/settings";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiFetch } from "@/lib/firebase";
import { formatCost } from "@/lib/format";
import type { Classification } from "@/lib/types";

function dayLabel(date: Date) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export default function HistoryPage() {
  const { findModel } = useSettings();
  const { role } = useSession();
  const isAdmin = role === "admin";
  const [items, setItems] = useState<Classification[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [mine, setMine] = useState(false);

  const load = useCallback(async (before: string | null) => {
    setLoading(true);
    setError(false);
    if (!before) setItems([]);
    try {
      const params = new URLSearchParams();
      if (before) params.set("before", before);
      if (mine) params.set("mine", "1");
      const res = await apiFetch(`/api/history?${params}`);
      if (!res.ok) throw new Error();
      const page: { items: Classification[]; nextCursor: string | null } = await res.json();
      setItems((all) => (before ? [...all, ...page.items] : page.items));
      setCursor(page.nextCursor);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [mine]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    load(null);
  }, [load, role]); // switching role changes what the API returns

  const [exporting, setExporting] = useState(false);
  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await apiFetch(`/api/history/export${mine ? "?mine=1" : ""}`);
      if (!res.ok) throw new Error();
      const name = res.headers.get("Content-Disposition")?.match(/filename="(.+)"/)?.[1] ?? "audit-log.csv";
      const url = URL.createObjectURL(await res.blob());
      const link = Object.assign(document.createElement("a"), { href: url, download: name });
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Couldn't export the audit log.");
    } finally {
      setExporting(false);
    }
  };

  const groups = Map.groupBy(items, (item) => dayLabel(new Date(item.createdAt)));

  return (
    <>
      <PageHeader
        title="History"
        description={isAdmin ? "Every classification across your team, newest first." : "Your classifications, newest first."}
        action={
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={exporting || items.length === 0}>
            {exporting ? <Loader2 className="animate-spin" /> : <Download />}
            Export CSV
          </Button>
        }
      />

      {isAdmin && (
        <Tabs value={mine ? "mine" : "everyone"} onValueChange={(value) => setMine(value === "mine")} className="mb-4">
          <TabsList>
            <TabsTrigger value="everyone">Everyone</TabsTrigger>
            <TabsTrigger value="mine">Only mine</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      {[...groups].map(([day, dayItems]) => (
        <section key={day} className="mb-6">
          <h2 className="mb-2 text-xs font-medium text-muted-foreground">{day}</h2>
          <ul className="divide-y rounded-lg border">
            {dayItems.map((item) => (
              <ResultRow
                key={item.id}
                imageUrl={item.imageUrl}
                hotdog={item.hotdog}
                details={[
                  new Date(item.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }),
                  item.user,
                  `${Math.round(item.confidence * 100)}%`,
                  findModel(item.model)?.name ?? item.model,
                  item.zdr ? "ZDR" : "No ZDR",
                  formatCost(item.costUsd),
                ].join(" · ")}
                feedback={{ id: item.id, initial: item.feedback }}
              />
            ))}
          </ul>
        </section>
      ))}

      {loading ? (
        <div className="flex justify-center py-6 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : error ? (
        <div className="py-6 text-center text-sm text-destructive">
          Couldn&apos;t load history.{" "}
          <button className="underline" onClick={() => load(items.length ? cursor : null)}>
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
          {mine || !isAdmin ? "You haven't classified anything yet." : "No classifications yet."}
        </div>
      ) : cursor ? (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => load(cursor)}>
            Load more
          </Button>
        </div>
      ) : (
        <p className="py-4 text-center text-xs text-muted-foreground">That&apos;s everything.</p>
      )}
    </>
  );
}
