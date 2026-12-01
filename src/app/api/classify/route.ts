import { getCatalog } from "@/lib/catalog";
import { classify } from "@/lib/classify";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
// Vercel rejects request bodies over 4.5 MB; the browser resizes before upload so this is rarely hit.
const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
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
  try {
    const verdict = await classify(image, model, zdr);
    return Response.json({ ...verdict, model, zdr, latencyMs: Date.now() - started });
  } catch (error) {
    console.error("classify failed", error);
    return Response.json({ error: "Classification failed. Try again." }, { status: 502 });
  }
}
