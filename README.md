# Todo — a small, private to-do list app

A complete to-do list web app built with **Next.js 16 (App Router)** and
**Supabase Postgres**. It supports accounts, private lists, sharing, filters,
dark mode, and a small automated test suite.

---

## Features

- Email + password signup, login, and logout (no email verification).
- Passwords hashed with **scrypt**, random per-user salt, constant-time compare.
- Database-backed opaque sessions in an `HttpOnly`, `SameSite=Lax` cookie
  (30-day expiry, `Secure` in production).
- Server-side login rate limiting per email + IP.
- Lists: create, rename, and delete (with a confirmation dialog).
- Items: add, edit, toggle done, delete, and clear completed.
- Open counts per list, plus All / Open / Done filters.
- Sharing with existing accounts only, with **viewer** and **editor** roles.
  Owners can change roles and revoke access.
- Strict per-user isolation enforced on the server for every read and write.
- Light/dark theme that respects the OS preference and remembers your choice.
- Responsive, keyboard-friendly, accessible UI.

---

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
3. In **Project Settings → API**, copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`

> The service-role key bypasses Row Level Security. It is used **only** in
> server code and must never be sent to the browser or committed.

### 3. Configure the environment

```bash
cp .env.example .env.local
```

Fill in:

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 4. Seed the demo data (optional)

```bash
npm run seed
```

The seed is a TypeScript script (`scripts/seed.ts`) that reads `.env.local`
through Next.js, hashes the demo passwords, and writes the demo accounts,
lists, items, and shares with the Supabase client. It is safe to re-run: it
resets the four fixed demo lists without touching other users or lists.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

After running `npm run seed`:

| Email                   | Password    | Notes                              |
| ----------------------- | ----------- | ---------------------------------- |
| `demo@example.com`      | `Demo1234!` | Owns and shares several lists      |
| `teammate@example.com`  | `Demo1234!` | Shares lists back with the demo user |

Sign in as `demo@example.com` to see owned lists, a list shared with you, and a
list you share with the teammate. Sign in as the teammate to see the other
side.

---

## Scripts

| Command             | What it does                       |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Start the development server       |
| `npm run build`     | Production build                   |
| `npm start`         | Serve the production build         |
| `npm run lint`      | Run ESLint                         |
| `npm run typecheck` | Run `tsc --noEmit`                 |
| `npm test`          | Run the Vitest suite once          |
| `npm run test:watch`| Run tests in watch mode            |
| `npm run seed`      | Reset/insert the demo data         |

---

## How it works

### Request flow

1. Reads and mutations happen in **Server Components** and **Server Actions**.
2. Each entry point calls `requireUser()`, which validates the session cookie
   against the `sessions` table and loads the user.
3. Data access goes through `src/lib/data/*`, which uses the service-role client
   and applies ownership/share checks in application code.
4. No client component ever talks to the database directly.

### Authorization model

| Role   | View list | Add/edit/toggle/delete items | Rename/delete list | Share / change roles |
| ------ | :-------: | :--------------------------: | :----------------: | :------------------: |
| Owner  |    ✅     |              ✅              |         ✅         |          ✅          |
| Editor |    ✅     |              ✅              |         ❌         |          ❌          |
| Viewer |    ✅     |              ❌              |         ❌         |          ❌          |

Every mutation re-checks access. A valid session is never treated as implicit
permission: the list owner is resolved from the database on each request, so
guessing a list or item ID does not grant access.

### Database security

`supabase/migrations/0001_init.sql` enables **RLS on every table and creates no
policies**. It also revokes all privileges from `anon` and `authenticated`.
This is a deny-by-default safety net: even if a public key were exposed, direct
table access returns nothing. The app connects with the service-role key from
the server only.

### Schema

- `users` — email, scrypt `password_hash`, timestamps.
- `sessions` — hashed session tokens, expiry, user reference.
- `lists` — name, `owner_id`.
- `list_members` — `(list_id, user_id)` with `viewer` / `editor` role.
- `items` — text, done flag, position, list reference.
- `login_attempts` — short-lived rate-limit records.

Triggers keep `updated_at` accurate and prevent an owner from being added as a
member of their own list.

---

## Project layout

```
src/
  app/
    (auth)/            # Login and signup pages + split-panel layout
    (app)/             # Authenticated shell (lists, list detail, errors)
    actions/           # Server Actions: auth, lists, items
    layout.tsx         # Root layout, theme bootstrap, metadata
    page.tsx           # Marketing/landing page
  components/          # UI: header, forms, cards, rows, dialogs, share panel
  lib/
    auth/              # Password hashing, session tokens, session helpers
    data/              # Authorization-aware data access
    actions/           # Shared action result types
    db.ts              # Server-only Supabase service-role client
    permissions.ts     # Role capability helpers
    validation.ts      # Zod schemas shared by actions
scripts/
  seed.ts              # TypeScript demo seeder (reads .env.local via @next/env)
supabase/
  migrations/0001_init.sql
```

---

## Security notes

- Passwords are never stored or logged in plain text.
- Session tokens are random 256-bit values; only their SHA-256 hash is stored.
- Session cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- Login attempts are throttled in the database (10 per 10 minutes per
  email + IP), and unknown emails still perform a scrypt verification to reduce
  timing differences.
- Server Actions validate all input with Zod before touching the database.
- Every list/item query is scoped by the authenticated user's id.
- No secrets are exposed to the client; `SUPABASE_SERVICE_ROLE_KEY` is only read
  in server code and the local seed script.
- The app intentionally has no password reset or email verification, per the
  brief. Add those before using it for anything sensitive.

---

## Testing

```bash
npm test
```

The suite covers validation schemas, role capabilities, password hashing and
verification, session token handling, and shared action helpers.

For an end-to-end check against a real Supabase project:

1. Run the migration, then `npm run seed`.
2. Log in as `demo@example.com`.
3. Create a list, add items, toggle and edit them, then delete an item.
4. Rename and delete a list (confirm the dialog).
5. Share a list with `teammate@example.com` as viewer, then as editor.
6. Sign in as the teammate in another browser and verify permissions.
7. Confirm that opening another user's list URL returns “not found”.

---

## Limitations / next steps

- **Not deployed.** Deployment (Vercel + hosted Supabase, etc.) is deliberately
  out of scope for this exercise.
- No password reset, email verification, or account deletion yet.
- Sharing is limited to people who already have an account.
- The service-role architecture is appropriate for this exercise; a
  per-request user-scoped client with RLS policies would be a stronger default
  for a larger production system.
