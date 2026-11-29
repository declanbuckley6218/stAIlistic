import "server-only";
import { getIronSession, SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export type SessionData = {
  userId?: number;
  name?: string;
};

const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: "stailistic_session",
};

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}

/** Returns the logged-in user's ID, or null. */
export async function getCurrentUserId(): Promise<number | null> {
  const session = await getSession();
  return session.userId ?? null;
}

/* Used in pages that require a id, wardobe, outfitter */
export async function requireUserId(): Promise<number> {
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("Not authenticated");
  return userId;
}
