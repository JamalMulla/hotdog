import { currentUser, forbidden, unauthorized } from "@/lib/auth";
import { getCatalog } from "@/lib/catalog";
import { db } from "@/lib/db";
import { getTeamSettings } from "@/lib/team";

export async function GET(request: Request) {
  if (!(await currentUser(request))) return unauthorized();
  return Response.json(await getTeamSettings());
}

// Body: { model: string, zdr: boolean, prompt: string }
export async function PUT(request: Request) {
  const user = await currentUser(request);
  if (!user) return unauthorized();
  if (user.role !== "admin") return forbidden();

  const { model, zdr, prompt } = await request.json();
  const info = (await getCatalog()).find((m) => m.id === model);
  if (!info || typeof zdr !== "boolean" || typeof prompt !== "string") {
    return Response.json({ error: "Invalid settings." }, { status: 400 });
  }
  if (!prompt.trim()) return Response.json({ error: "The prompt can't be empty." }, { status: 400 });
  if (zdr && !info.zdr) {
    return Response.json({ error: `${info.name} has no zero-data-retention provider.` }, { status: 400 });
  }

  const { error } = await db().from("team_settings").update({ model, zdr, prompt: prompt.trim() }).eq("id", true);
  if (error) {
    console.error("saving settings failed", error);
    return Response.json({ error: "Couldn't save settings." }, { status: 500 });
  }
  return Response.json({ model, zdr, prompt: prompt.trim() });
}
