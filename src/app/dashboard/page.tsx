"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useSession } from "@/components/auth";
import { PageHeader } from "@/components/page-header";
import { useSettings } from "@/components/settings";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/firebase";
import { formatCost } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Stats } from "@/lib/types";

const chartConfig = { total: { label: "Classifications", color: "var(--primary)" } } satisfies ChartConfig;

const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "—");
const seconds = (ms: number) => (ms ? `${(ms / 1000).toFixed(1)}s` : "—");

export default function DashboardPage() {
  const { findModel } = useSettings();
  const { role } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the old role's numbers while reloading
    setStats(null);
    apiFetch("/api/stats")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setStats)
      .catch(() => setError(true));
  }, [role]);

  if (error) return <p className="text-sm text-destructive">Couldn&apos;t load the dashboard.</p>;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={role === "admin" ? "Usage and accuracy across your team." : "Your usage and accuracy."}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Tile label="Classifications" value={stats?.total.toLocaleString()} />
        <Tile label="Hotdog rate" value={stats ? percent(stats.hotdogs, stats.total) : undefined} />
        <Tile
          label="Accuracy"
          value={stats ? percent(stats.correct, stats.reviewed) : undefined}
          note={stats ? `${stats.reviewed} reviewed` : undefined}
        />
        <Tile label="Avg response time" value={stats ? seconds(stats.avgLatencyMs) : undefined} />
        <Tile
          label="Total cost"
          value={stats ? formatCost(stats.costUsd) : undefined}
          note={stats?.total ? `${formatCost(stats.costUsd / stats.total)} per image` : undefined}
          className="col-span-2 lg:col-span-1"
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-medium">Classifications per day</h2>
        <div className="rounded-lg border p-4">
          {stats ? (
            <ChartContainer config={chartConfig} className="h-56 w-full">
              <BarChart data={stats.byDay} margin={{ left: -20 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(day) => new Date(day).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                  minTickGap={16}
                />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <ChartTooltip
                  cursor={{ fill: "var(--muted)" }}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(day) =>
                        new Date(day).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })
                      }
                    />
                  }
                />
                <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          ) : (
            <Skeleton className="h-56 w-full" />
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-medium">By model</h2>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Model</TableHead>
                <TableHead className="text-right">Classifications</TableHead>
                <TableHead className="text-right">Hotdog rate</TableHead>
                <TableHead className="text-right">Accuracy</TableHead>
                <TableHead className="text-right">Avg time</TableHead>
                <TableHead className="text-right">Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats?.byModel.map((m) => (
                <TableRow key={m.model}>
                  <TableCell className="font-medium">{findModel(m.model)?.name ?? m.model}</TableCell>
                  <TableCell className="text-right tabular-nums">{m.total}</TableCell>
                  <TableCell className="text-right tabular-nums">{percent(m.hotdogs, m.total)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {percent(m.correct, m.reviewed)}
                    <span className="ml-1 text-xs text-muted-foreground">({m.reviewed})</span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{seconds(m.avgLatencyMs)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCost(m.costUsd)}</TableCell>
                </TableRow>
              ))}
              {stats?.byModel.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    No classifications yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {role === "admin" && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-medium">By user</h2>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead className="text-right">Classifications</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats?.byUser.map((u) => (
                  <TableRow key={u.userId}>
                    <TableCell>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{u.total}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatCost(u.costUsd)}</TableCell>
                  </TableRow>
                ))}
                {stats?.byUser.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                      No classifications yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </section>
      )}
    </>
  );
}

function Tile({ label, value, note, className }: { label: string; value?: string; note?: string; className?: string }) {
  return (
    <div className={cn("rounded-lg border p-4", className)}>
      <div className="text-xs text-muted-foreground">{label}</div>
      {value === undefined ? (
        <Skeleton className="mt-2 h-7 w-16" />
      ) : (
        <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      )}
      {note && <div className="text-xs text-muted-foreground">{note}</div>}
    </div>
  );
}
