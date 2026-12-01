import { currentUser, unauthorized } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  if (!(await currentUser(request))) return unauthorized();
  const { data, error } = await db().rpc("classification_stats");
  if (error) {
    console.error("loading stats failed", error);
    return Response.json({ error: "Couldn't load stats." }, { status: 500 });
  }
  return Response.json(data);
}
