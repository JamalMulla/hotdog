import { IMAGES_BUCKET, db } from "@/lib/db";
import type { Classification } from "@/lib/types";
import { visitorId, visitorLabel } from "@/lib/visitor";

const PAGE_SIZE = 30;

export async function GET(request: Request) {
  const before = new URL(request.url).searchParams.get("before");
  const supabase = db();

  let query = supabase.from("classifications").select().order("created_at", { ascending: false }).limit(PAGE_SIZE);
  if (before) query = query.lt("created_at", before);
  const { data: rows, error } = await query;
  if (error) {
    console.error("loading history failed", error);
    return Response.json({ error: "Couldn't load history." }, { status: 500 });
  }

  const signed = rows.length
    ? (await supabase.storage.from(IMAGES_BUCKET).createSignedUrls(rows.map((r) => r.image_path), 60 * 60)).data
    : [];
  const me = await visitorId();

  const items: Classification[] = rows.map((r, i) => ({
    id: r.id,
    createdAt: r.created_at,
    user: visitorLabel(r.user_id, me),
    fileName: r.file_name,
    imageUrl: signed?.[i]?.signedUrl ?? "",
    hotdog: r.hotdog,
    confidence: r.confidence,
    model: r.model,
    zdr: r.zdr,
    latencyMs: r.latency_ms,
    feedback: r.feedback,
  }));

  return Response.json({ items, nextCursor: rows.length === PAGE_SIZE ? rows.at(-1)!.created_at : null });
}
