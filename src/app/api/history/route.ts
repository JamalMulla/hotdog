import { currentUser, unauthorized } from "@/lib/auth";
import { IMAGES_BUCKET, db } from "@/lib/db";
import type { Classification } from "@/lib/types";

const PAGE_SIZE = 30;

export async function GET(request: Request) {
  const user = await currentUser(request);
  if (!user) return unauthorized();

  const params = new URL(request.url).searchParams;
  const before = params.get("before");
  const supabase = db();

  const limit = Math.min(Number(params.get("limit")) || PAGE_SIZE, PAGE_SIZE);
  let query = supabase.from("classifications").select().order("created_at", { ascending: false }).limit(limit);
  if (before) query = query.lt("created_at", before);
  // Members only ever see their own classifications.
  if (params.has("mine") || user.role !== "admin") query = query.eq("user_id", user.id);
  const { data: rows, error } = await query;
  if (error) {
    console.error("loading history failed", error);
    return Response.json({ error: "Couldn't load history." }, { status: 500 });
  }

  const signed = rows.length
    ? (await supabase.storage.from(IMAGES_BUCKET).createSignedUrls(rows.map((r) => r.image_path), 60 * 60)).data
    : [];

  const items: Classification[] = rows.map((r, i) => ({
    id: r.id,
    createdAt: r.created_at,
    user: r.user_id === user.id ? "You" : r.user_name,
    fileName: r.file_name,
    imageUrl: signed?.[i]?.signedUrl ?? "",
    hotdog: r.hotdog,
    confidence: r.confidence,
    model: r.model,
    zdr: r.zdr,
    latencyMs: r.latency_ms,
    costUsd: r.cost_usd,
    provider: r.provider,
    feedback: r.feedback,
  }));

  return Response.json({ items, nextCursor: rows.length === limit ? rows.at(-1)!.created_at : null });
}
