import "server-only";

import { getSupabaseAdmin, reportDatabaseError } from "@/lib/db";

export type UserRecord = {
  id: string;
  email: string;
};

export async function findUserByEmail(
  email: string,
): Promise<UserRecord | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("users")
    .select("id, email")
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (error) {
    reportDatabaseError("find user by email", error);
    throw new Error("Could not look up that account.");
  }

  return (data as UserRecord | null) ?? null;
}
