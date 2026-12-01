import { db } from "@/lib/db";

export type TeamSettings = { model: string; zdr: boolean };

export async function getTeamSettings(): Promise<TeamSettings> {
  const { data, error } = await db().from("team_settings").select("model, zdr").single();
  if (error) throw error;
  return data;
}
