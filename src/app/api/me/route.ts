import { currentUser, unauthorized } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const user = await currentUser(request);
  if (!user) return unauthorized();
  return Response.json({ role: user.role });
}

// Demo only: lets anyone switch their own role so both sides of the app can be tried.
// In production roles would come from the identity provider or be granted by an admin.
export async function PATCH(request: Request) {
  const user = await currentUser(request);
  if (!user) return unauthorized();
  const { role } = await request.json();
  if (role !== "admin" && role !== "member") return Response.json({ error: "Unknown role." }, { status: 400 });
  const { error } = await db().from("members").update({ role }).eq("id", user.id);
  if (error) {
    console.error("switching role failed", error);
    return Response.json({ error: "Couldn't switch role." }, { status: 500 });
  }
  return Response.json({ role });
}
