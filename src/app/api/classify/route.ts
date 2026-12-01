import { getCatalog } from "@/lib/catalog";
import { classify } from "@/lib/classify";
import { IMAGES_BUCKET, db } from "@/lib/db";
import { currentUser, unauthorized } from "@/lib/auth";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
// Vercel rejects request bodies over 4.5 MB; the browser resizes before upload so this is rarely hit.
const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  const user = await currentUser(request);
  if (!user) return unauthorized();

  const form = await request.formData();
  const image = form.get("image");
  const model = String(form.get("model"));
  const zdr = form.get("zdr") === "true";

  if (!(image instanceof File) || !IMAGE_TYPES.includes(image.type)) {
    return Response.json({ error: "Upload a JPEG, PNG, WebP or GIF image." }, { status: 400 });
  }
  if (image.size > MAX_BYTES) {
    return Response.json({ error: "Images must be under 4 MB." }, { status: 413 });
  }
  const info = (await getCatalog()).find((m) => m.id === model);
  if (!info) {
    return Response.json({ error: `Unknown model ${model}.` }, { status: 400 });
  }
  if (zdr && !info.zdr) {
    return Response.json({ error: `${info.name} has no zero-data-retention provider.` }, { status: 400 });
  }

  const started = Date.now();
  let verdict;
  try {
    verdict = await classify(image, model, zdr);
  } catch (error) {
    console.error("classify failed", error);
    return Response.json({ error: "Classification failed. Try again." }, { status: 502 });
  }
  const latencyMs = Date.now() - started;

  const id = crypto.randomUUID();
  const imagePath = `${id}.${image.type.split("/")[1]}`;
  const supabase = db();
  const upload = await supabase.storage.from(IMAGES_BUCKET).upload(imagePath, image, { contentType: image.type });
  const insert =
    upload.error ??
    (
      await supabase.from("classifications").insert({
        id,
        user_id: user.id,
        user_name: user.name,
        user_email: user.email,
        file_name: image.name,
        image_path: imagePath,
        hotdog: verdict.hotdog,
        confidence: verdict.confidence,
        model,
        zdr,
        latency_ms: latencyMs,
        cost_usd: verdict.costUsd,
        generation_id: verdict.generationId,
        provider: verdict.provider,
      })
    ).error;
  if (insert) {
    console.error("saving classification failed", insert);
    return Response.json({ error: "Couldn't save the result. Try again." }, { status: 500 });
  }

  return Response.json({
    id,
    hotdog: verdict.hotdog,
    confidence: verdict.confidence,
    costUsd: verdict.costUsd,
    provider: verdict.provider,
    model,
    zdr,
    latencyMs,
  });
}
