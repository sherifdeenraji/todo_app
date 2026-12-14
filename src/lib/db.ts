import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let adminClient: SupabaseClient | null = null;

/**
 * Returns a server-only Supabase client authenticated with the service-role
 * key. This key must never be exposed to the browser.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (adminClient) {
    return adminClient;
  }

  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase configuration. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
    );
  }

  if (!/^https?:\/\//i.test(url)) {
    throw new Error("SUPABASE_URL must be an absolute http(s) URL.");
  }

  adminClient = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

  return adminClient;
}

export function reportDatabaseError(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[todo-list] ${context}: ${message}`);
}
