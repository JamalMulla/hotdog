import Papa from "papaparse";
import { currentUser, unauthorized } from "@/lib/auth";
import { db } from "@/lib/db";

// Supabase returns at most 1000 rows per request.
const BATCH = 1000;

export async function GET(request: Request) {
  const user = await currentUser(request);
  if (!user) return unauthorized();
  const mine = new URL(request.url).searchParams.has("mine") || user.role !== "admin";

  const rows = [];
  for (let from = 0; ; from += BATCH) {
    let query = db().from("classifications").select().order("created_at", { ascending: false });
    if (mine) query = query.eq("user_id", user.id);
    const { data, error } = await query.range(from, from + BATCH - 1);
    if (error) {
      console.error("exporting history failed", error);
      return Response.json({ error: "Couldn't export history." }, { status: 500 });
    }
    rows.push(...data);
    if (data.length < BATCH) break;
  }

  const csv = Papa.unparse({
    fields: ["Time", "User", "Email", "File", "Verdict", "Confidence", "Model", "Prompt", "Provider", "Zero data retention", "Response time (ms)", "Cost (USD)", "Feedback", "Feedback by", "Feedback at"],
    data: rows.map((r) => [
      r.created_at,
      r.user_name,
      r.user_email,
      r.file_name,
      r.hotdog ? "Hotdog" : "Not Hotdog",
      r.confidence,
      r.model,
      r.prompt ?? "",
      r.provider ?? "",
      r.zdr ? "Yes" : "No",
      r.latency_ms,
      r.cost_usd ?? "",
      r.feedback === null ? "" : r.feedback ? "Correct" : "Wrong",
      r.feedback_by_name ?? "",
      r.feedback_at ?? "",
    ]),
  });

  // The byte-order mark makes Excel read the file as UTF-8.
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hotdog-audit-log-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
