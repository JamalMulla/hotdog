import { currentUser, forbidden, unauthorized } from "@/lib/auth";
import { db } from "@/lib/db";

// Body: { role: "admin" | "member" }
export async function PATCH(request: Request, ctx: RouteContext<"/api/members/[id]">) {
  const user = await currentUser(request);
  if (!user) return unauthorized();
  if (user.role !== "admin") return forbidden();

  const { id } = await ctx.params;
  const { role } = await request.json();
  if (role !== "admin" && role !== "member") return Response.json({ error: "Unknown role." }, { status: 400 });

  const { data, error } = await db().from("members").update({ role }).eq("id", id).select("id");
  if (error) {
    console.error("changing role failed", error);
    return Response.json({ error: "Couldn't change role." }, { status: 500 });
  }
  if (!data.length) return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ ok: true });
}
