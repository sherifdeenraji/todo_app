"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  DUMMY_PASSWORD_HASH,
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";
import { createSession, deleteCurrentSession } from "@/lib/auth/session";
import { getSupabaseAdmin, reportDatabaseError } from "@/lib/db";
import {
  errorState,
  invalidState,
  type ActionState,
} from "@/lib/actions/result";
import { loginSchema, signupSchema } from "@/lib/validation";

const LOGIN_ATTEMPT_LIMIT = 10;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const ATTEMPT_RETENTION_MS = 24 * 60 * 60 * 1000;

const invalidCredentialsMessage = "Email or password is incorrect.";

async function getClientIp(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const candidate =
    forwarded?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown";

  return candidate.slice(0, 100);
}

async function recordFailedLogin(key: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("login_attempts").insert({ key });

  if (error) {
    reportDatabaseError("record login attempt", error);
  }

  await supabase
    .from("login_attempts")
    .delete()
    .lt(
      "attempted_at",
      new Date(Date.now() - ATTEMPT_RETENTION_MS).toISOString(),
    );
}

export async function signup(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return invalidState(parsed.error);
  }

  const email = parsed.data.email.toLowerCase();
  const supabase = getSupabaseAdmin();

  const { data: existing, error: existingError } = await supabase
    .from("users")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existingError) {
    reportDatabaseError("check existing account", existingError);
    return errorState("We could not create your account. Please try again.");
  }

  if (existing) {
    return errorState("An account with this email already exists. Try logging in.", {
      email: ["This email is already registered."],
    });
  }

  const passwordHash = await hashPassword(parsed.data.password);

  const { data: user, error: createError } = await supabase
    .from("users")
    .insert({ email, password_hash: passwordHash })
    .select("id")
    .single();

  if (createError) {
    if (createError.code === "23505") {
      return errorState(
        "An account with this email already exists. Try logging in.",
        { email: ["This email is already registered."] },
      );
    }

    reportDatabaseError("create account", createError);
    return errorState("We could not create your account. Please try again.");
  }

  await createSession(user.id);
  redirect("/lists");
}

export async function login(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return invalidState(parsed.error);
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;
  const supabase = getSupabaseAdmin();

  const ip = await getClientIp();
  const attemptKey = createHash("sha256")
    .update(`${email}|${ip}`)
    .digest("hex");

  const windowStart = new Date(Date.now() - LOGIN_WINDOW_MS).toISOString();
  const { count, error: countError } = await supabase
    .from("login_attempts")
    .select("id", { count: "exact", head: true })
    .eq("key", attemptKey)
    .gte("attempted_at", windowStart);

  if (countError) {
    reportDatabaseError("read login attempts", countError);
  } else if ((count ?? 0) >= LOGIN_ATTEMPT_LIMIT) {
    return errorState(
      "Too many login attempts. Wait a few minutes and try again.",
    );
  }

  const { data: user, error: userError } = await supabase
    .from("users")
    .select("id, email, password_hash")
    .eq("email", email)
    .maybeSingle();

  if (userError) {
    reportDatabaseError("load login account", userError);
    return errorState("We could not sign you in. Please try again.");
  }

  if (!user) {
    await verifyPassword(password, DUMMY_PASSWORD_HASH);
    await recordFailedLogin(attemptKey);
    return errorState(invalidCredentialsMessage);
  }

  const passwordMatches = await verifyPassword(password, user.password_hash);

  if (!passwordMatches) {
    await recordFailedLogin(attemptKey);
    return errorState(invalidCredentialsMessage);
  }

  await supabase.from("login_attempts").delete().eq("key", attemptKey);
  await createSession(user.id);
  redirect("/lists");
}

export async function logout(): Promise<void> {
  await deleteCurrentSession();
  redirect("/login");
}
