/**
 * Seeds the demo data for the todo app.
 *
 * Usage:
 *   1. Put SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *   2. Run the migration in supabase/migrations/0001_init.sql
 *   3. npm run seed
 *
 * This script is safe to re-run. It resets the four fixed demo lists (items
 * and shares included) but leaves other users, lists, and sessions alone.
 */

import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";

import { hashPassword } from "../src/lib/auth/password";

loadEnvConfig(process.cwd());

const DEMO_EMAIL = "demo@example.com";
const TEAMMATE_EMAIL = "teammate@example.com";
const DEMO_PASSWORD = "Demo1234!";

const LIST_LAUNCH = "c3333333-3333-4333-8333-333333333331";
const LIST_ERRANDS = "c3333333-3333-4333-8333-333333333332";
const LIST_OFFSITE = "c3333333-3333-4333-8333-333333333333";
const LIST_READING = "c3333333-3333-4333-8333-333333333334";

function itemId(index: number): string {
  return `d4444444-4444-4444-8444-${String(index).padStart(12, "0")}`;
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

const lists = [
  {
    id: LIST_LAUNCH,
    owner: "demo" as const,
    name: "Launch checklist",
    created_at: daysAgo(3),
  },
  {
    id: LIST_ERRANDS,
    owner: "demo" as const,
    name: "Weekend errands",
    created_at: daysAgo(9),
  },
  {
    id: LIST_OFFSITE,
    owner: "teammate" as const,
    name: "Team offsite",
    created_at: daysAgo(6),
  },
  {
    id: LIST_READING,
    owner: "demo" as const,
    name: "Shared reading list",
    created_at: daysAgo(12),
  },
];

const items = [
  {
    id: itemId(1),
    list_id: LIST_LAUNCH,
    text: "Draft the project brief",
    done: true,
    position: 0,
    created_at: daysAgo(3),
    updated_at: daysAgo(2),
  },
  {
    id: itemId(2),
    list_id: LIST_LAUNCH,
    text: "Share the plan with the team",
    done: false,
    position: 1,
    created_at: daysAgo(3),
    updated_at: daysAgo(3),
  },
  {
    id: itemId(3),
    list_id: LIST_LAUNCH,
    text: "Book the kickoff room",
    done: false,
    position: 2,
    created_at: daysAgo(3),
    updated_at: daysAgo(3),
  },
  {
    id: itemId(4),
    list_id: LIST_LAUNCH,
    text: "Send the welcome email",
    done: true,
    position: 3,
    created_at: daysAgo(2),
    updated_at: daysAgo(1),
  },
  {
    id: itemId(5),
    list_id: LIST_LAUNCH,
    text: "Review the first milestone",
    done: false,
    position: 4,
    created_at: daysAgo(1),
    updated_at: daysAgo(1),
  },
  {
    id: itemId(6),
    list_id: LIST_ERRANDS,
    text: "Pick up coffee beans",
    done: false,
    position: 0,
    created_at: daysAgo(9),
    updated_at: daysAgo(9),
  },
  {
    id: itemId(7),
    list_id: LIST_ERRANDS,
    text: "Return the library books",
    done: true,
    position: 1,
    created_at: daysAgo(9),
    updated_at: daysAgo(8),
  },
  {
    id: itemId(8),
    list_id: LIST_ERRANDS,
    text: "Water the plants",
    done: false,
    position: 2,
    created_at: daysAgo(8),
    updated_at: daysAgo(8),
  },
  {
    id: itemId(9),
    list_id: LIST_OFFSITE,
    text: "Choose a date",
    done: true,
    position: 0,
    created_at: daysAgo(6),
    updated_at: daysAgo(5),
  },
  {
    id: itemId(10),
    list_id: LIST_OFFSITE,
    text: "Shortlist venues",
    done: false,
    position: 1,
    created_at: daysAgo(6),
    updated_at: daysAgo(6),
  },
  {
    id: itemId(11),
    list_id: LIST_OFFSITE,
    text: "Send the calendar invite",
    done: false,
    position: 2,
    created_at: daysAgo(5),
    updated_at: daysAgo(5),
  },
  {
    id: itemId(12),
    list_id: LIST_READING,
    text: "Finish chapter 3",
    done: true,
    position: 0,
    created_at: daysAgo(12),
    updated_at: daysAgo(10),
  },
  {
    id: itemId(13),
    list_id: LIST_READING,
    text: "Take notes on chapter 4",
    done: false,
    position: 1,
    created_at: daysAgo(12),
    updated_at: daysAgo(12),
  },
];

type SeedError = { message: string } | null;

function check(error: SeedError, action: string): void {
  if (error) {
    throw new Error(`${action}: ${error.message}`);
  }
}

function readConfig(): { url: string; serviceRoleKey: string } {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (or the shell) before seeding.",
    );
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("not http(s)");
    }
  } catch {
    throw new Error("SUPABASE_URL must be an absolute http(s) URL.");
  }

  return { url, serviceRoleKey };
}

async function main(): Promise<void> {
  const { url, serviceRoleKey } = readConfig();

  const supabase = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

  const { error: probeError } = await supabase
    .from("users")
    .select("id", { count: "exact", head: true });

  check(
    probeError,
    "Could not read the users table. Run supabase/migrations/0001_init.sql first",
  );

  console.log("Seeding demo data…");

  const [demoHash, teammateHash] = await Promise.all([
    hashPassword(DEMO_PASSWORD),
    hashPassword(DEMO_PASSWORD),
  ]);

  const { data: userRows, error: userError } = await supabase
    .from("users")
    .upsert(
      [
        { email: DEMO_EMAIL, password_hash: demoHash },
        { email: TEAMMATE_EMAIL, password_hash: teammateHash },
      ],
      { onConflict: "email" },
    )
    .select("id, email");

  check(userError, "Could not create the demo accounts");

  const users = (userRows ?? []) as { id: string; email: string }[];
  const demo = users.find((user) => user.email === DEMO_EMAIL);
  const teammate = users.find((user) => user.email === TEAMMATE_EMAIL);

  if (!demo || !teammate) {
    throw new Error(
      "The demo accounts were written but could not be read back. Check the service-role key and table grants.",
    );
  }

  const ownerIds = { demo: demo.id, teammate: teammate.id };

  const { error: listError } = await supabase.from("lists").upsert(
    lists.map(({ owner, ...list }) => ({
      ...list,
      owner_id: ownerIds[owner],
    })),
    { onConflict: "id" },
  );

  check(listError, "Could not create the demo lists");

  const listIds = lists.map((list) => list.id);

  // Reset the demo lists so re-running this script is deterministic.
  check(
    (
      await supabase
        .from("items")
        .delete()
        .in("list_id", listIds)
    ).error,
    "Could not clear old demo items",
  );

  check(
    (
      await supabase
        .from("list_members")
        .delete()
        .in("list_id", listIds)
    ).error,
    "Could not clear old demo shares",
  );

  const { error: itemError } = await supabase.from("items").insert(items);
  check(itemError, "Could not create the demo items");

  const { error: memberError } = await supabase.from("list_members").insert([
    {
      list_id: LIST_OFFSITE,
      user_id: demo.id,
      role: "editor",
      created_at: daysAgo(5),
    },
    {
      list_id: LIST_READING,
      user_id: teammate.id,
      role: "viewer",
      created_at: daysAgo(11),
    },
  ]);

  check(memberError, "Could not create the demo shares");

  console.log("");
  console.log("Seed complete.");
  console.log(`  ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`  ${TEAMMATE_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(
    `  ${lists.length} lists, ${items.length} items, 2 shares (re-runnable)`,
  );
  console.log("");
  console.log("Log in at /login to explore the demo data.");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\nSeed failed: ${message}`);
  process.exitCode = 1;
});
