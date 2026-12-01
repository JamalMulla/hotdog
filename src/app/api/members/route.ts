import { currentUser, forbidden, unauthorized } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const user = await currentUser(request);
  if (!user) return unauthorized();
  if (user.role !== "admin") return forbidden();
  const { data, error } = await db().from("members").select("id, name, email, role, createdAt:created_at").order("created_at");
  if (error) {
    console.error("loading members failed", error);
    return Response.json({ error: "Couldn't load members." }, { status: 500 });
  }
  return Response.json(data);
}
