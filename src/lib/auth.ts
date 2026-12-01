import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "@/config/env";

export type User = { id: string; name: string; email: string };

// Firebase ID tokens are JWTs signed by Google; verifying them with these public keys is Firebase's
// documented alternative to firebase-admin.
const keys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

export async function currentUser(request: Request): Promise<User | null> {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;
  try {
    const { payload } = await jwtVerify<{ name?: string; email?: string }>(token, keys, {
      issuer: `https://securetoken.google.com/${env.firebaseProjectId}`,
      audience: env.firebaseProjectId,
    });
    if (!payload.sub) return null;
    const email = payload.email ?? "";
    return { id: payload.sub, name: payload.name ?? email, email };
  } catch {
    return null;
  }
}

export const unauthorized = () => Response.json({ error: "Sign in to continue." }, { status: 401 });
