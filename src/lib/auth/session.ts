import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";

import { getSupabaseAdmin, reportDatabaseError } from "@/lib/db";
import { SESSION_COOKIE_NAME } from "@/lib/auth/cookie";
import {
  generateSessionToken,
  hashSessionToken,
  sessionExpiryFromNow,
} from "@/lib/auth/session-token";

export type SessionUser = {
  id: string;
  email: string;
};

const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
};

export async function createSession(userId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = sessionExpiryFromNow();

  const { error } = await supabase.from("sessions").insert({
    user_id: userId,
    token_hash: tokenHash,
    expires_at: expiresAt.toISOString(),
  });

  if (error) {
    reportDatabaseError("create session", error);
    throw new Error("Could not start a session.");
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    ...sessionCookieOptions,
    expires: expiresAt,
  });

  // Opportunistic cleanup so the sessions table does not grow forever.
  await supabase
    .from("sessions")
    .delete()
    .eq("user_id", userId)
    .lt("expires_at", new Date().toISOString());
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  const tokenHash = hashSessionToken(token);

  const { data: session, error: sessionError } = await supabase
    .from("sessions")
    .select("user_id, expires_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (sessionError) {
    reportDatabaseError("read session", sessionError);
    return null;
  }

  if (!session) {
    return null;
  }

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    await supabase.from("sessions").delete().eq("token_hash", tokenHash);
    return null;
  }

  const { data: user, error: userError } = await supabase
    .from("users")
    .select("id, email")
    .eq("id", session.user_id)
    .maybeSingle();

  if (userError) {
    reportDatabaseError("read session user", userError);
    return null;
  }

  if (!user) {
    return null;
  }

  return { id: user.id, email: user.email };
});

export async function deleteCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("sessions")
      .delete()
      .eq("token_hash", hashSessionToken(token));

    if (error) {
      reportDatabaseError("delete session", error);
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}
