import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { env } from "@/config/env";

export type User = { id: string; name: string; email: string };

// Verifying ID tokens only needs the project ID (Google's public keys), not a service account.
function adminAuth() {
  return getAuth(getApps()[0] ?? initializeApp({ projectId: env.firebaseProjectId }));
}

export async function currentUser(request: Request): Promise<User | null> {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;
  try {
    const decoded = await adminAuth().verifyIdToken(token);
    const email = decoded.email ?? "";
    return { id: decoded.uid, name: decoded.name ?? email, email };
  } catch {
    return null;
  }
}

export const unauthorized = () => Response.json({ error: "Sign in to continue." }, { status: 401 });
