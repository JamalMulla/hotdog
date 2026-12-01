import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "@/config/env";
import { db } from "@/lib/db";

export type Role = "admin" | "member";
export type User = { id: string; name: string; email: string; role: Role };

// Firebase ID tokens are JWTs signed by Google; verifying them with these public keys is Firebase's
// documented alternative to firebase-admin.
const keys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

export async function currentUser(request: Request): Promise<User | null> {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;
  let id, name, email;
  try {
    const { payload } = await jwtVerify<{ name?: string; email?: string }>(token, keys, {
      issuer: `https://securetoken.google.com/${env.firebaseProjectId}`,
      audience: env.firebaseProjectId,
    });
    if (!payload.sub) return null;
    id = payload.sub;
    email = payload.email ?? "";
    name = payload.name ?? email;
  } catch {
    return null;
  }

  const supabase = db();
  const { data: member, error } = await supabase.from("members").select("role").eq("id", id).maybeSingle();
  if (error) throw error;
  if (member) return { id, name, email, role: member.role };

  // Anyone signing in for the first time joins the team as a member.
  const insert = await supabase.from("members").upsert({ id, name, email }, { ignoreDuplicates: true });
  if (insert.error) throw insert.error;
  return { id, name, email, role: "member" };
}

export const unauthorized = () => Response.json({ error: "Sign in to continue." }, { status: 401 });
export const forbidden = () => Response.json({ error: "Only admins can do that." }, { status: 403 });
