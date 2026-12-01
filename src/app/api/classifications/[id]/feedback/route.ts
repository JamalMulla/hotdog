import { db } from "@/lib/db";
import { visitorId } from "@/lib/visitor";

// Body: { correct: true | false | null } — null clears the feedback.
export async function POST(request: Request, ctx: RouteContext<"/api/classifications/[id]/feedback">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "Not found." }, { status: 404 });
  const { correct } = await request.json();
  if (correct !== true && correct !== false && correct !== null) {
    return Response.json({ error: "correct must be true, false or null." }, { status: 400 });
  }

  const { data, error } = await db()
    .from("classifications")
    .update({
      feedback: correct,
      feedback_by: correct === null ? null : await visitorId({ create: true }),
      feedback_at: correct === null ? null : new Date().toISOString(),
    })
    .eq("id", id)
    .select("id");
  if (error) {
    console.error("saving feedback failed", error);
    return Response.json({ error: "Couldn't save feedback." }, { status: 500 });
  }
  if (!data.length) return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ ok: true });
}
