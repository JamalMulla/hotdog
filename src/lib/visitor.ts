import { cookies } from "next/headers";

const COOKIE = "visitor_id";

// Every browser gets an anonymous ID so the audit log can say who did what without accounts.
export async function visitorId({ create = false } = {}) {
  const store = await cookies();
  const existing = store.get(COOKIE)?.value;
  if (existing || !create) return existing;

  const id = crypto.randomUUID();
  store.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}

export function visitorLabel(id: string, current: string | undefined) {
  return id === current ? "You" : `User ${id.slice(0, 4)}`;
}
