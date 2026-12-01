import { db } from "@/lib/db";

export type TeamSettings = { model: string; zdr: boolean; prompt: string };

export async function getTeamSettings(): Promise<TeamSettings> {
  const { data, error } = await db().from("team_settings").select("model, zdr, prompt").single();
  if (error) throw error;
  return data;
}
