import { currentUser, unauthorized } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const user = await currentUser(request);
  if (!user) return unauthorized();
  // Admins see the whole team; members see their own usage.
  const { data, error } = await db().rpc("classification_stats", user.role === "admin" ? {} : { only_user: user.id });
  if (error) {
    console.error("loading stats failed", error);
    return Response.json({ error: "Couldn't load stats." }, { status: 500 });
  }
  return Response.json(data);
}
