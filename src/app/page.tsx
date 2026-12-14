import Link from "next/link";
import { redirect } from "next/navigation";

import {
  CheckIcon,
  ListIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonClass } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";

function Brand() {
  return (
    <Link
      className="inline-flex items-center gap-2 rounded-full text-sm font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      href="/"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-accent text-accent-foreground shadow-sm">
        <CheckIcon size={17} />
      </span>
      todo.
    </Link>
  );
}

function PreviewCard() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-md animate-rise"
    >
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-accent/5 blur-2xl" />
      <div className="rounded-3xl border border-border bg-surface p-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)] sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              Shared with you
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              Launch checklist
            </h2>
            <p className="mt-1 text-xs text-muted">by demo@example.com</p>
          </div>
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-muted">
            Editor
          </span>
        </div>

        <div className="mt-5 space-y-1">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm text-muted">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <CheckIcon size={12} />
            </span>
            <span className="line-through">Draft the project brief</span>
          </div>
          <div className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm">
            <span className="h-5 w-5 shrink-0 rounded-full border border-border" />
            Share the plan with the team
          </div>
          <div className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm">
            <span className="h-5 w-5 shrink-0 rounded-full border border-border" />
            Book the kickoff room
          </div>
          <div className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm">
            <span className="h-5 w-5 shrink-0 rounded-full border border-border" />
            Review the first milestone
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <span className="text-xs text-muted">3 open · 1 done</span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
            <UsersIcon size={14} />
            2 people
          </span>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    icon: ShieldIcon,
    title: "Only your lists",
    body: "Every query is scoped to your account on the server. Guessing a URL does not open someone else's list.",
  },
  {
    icon: CheckIcon,
    title: "Done stays done",
    body: "Tick items off, watch the open count fall, and keep finished work quietly out of the way.",
  },
  {
    icon: ListIcon,
    title: "Small on purpose",
    body: "Create a list, add what matters, and get on with your day. No setup ritual, no clutter.",
  },
];

export default async function Home() {
  const user = await getSessionUser();

  if (user) {
    redirect("/lists");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <Brand />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link
            className={buttonClass({
              variant: "ghost",
              size: "sm",
              className: "hidden sm:inline-flex",
            })}
            href="/login"
          >
            Log in
          </Link>
          <Link
            className={buttonClass({ size: "sm" })}
            href="/signup"
          >
            Get started
          </Link>
        </div>
      </header>

      <main className="flex-1" id="main">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-28 lg:pt-20">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
              A smaller, calmer todo app
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Make room for what matters.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted sm:text-lg">
              A private place for your lists, with just enough structure to keep
              the day moving. Create, tick off, share when it helps.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                className={buttonClass({ size: "lg" })}
                href="/signup"
              >
                Create your first list
              </Link>
              <Link
                className={buttonClass({
                  variant: "secondary",
                  size: "lg",
                })}
                href="/login"
              >
                I already have an account
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted">
              Demo account: demo@example.com · Demo1234!
            </p>
          </div>

          <PreviewCard />
        </section>

        <section className="border-t border-border bg-surface-muted/50">
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 sm:px-8 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-accent shadow-sm">
                    <Icon size={19} />
                  </span>
                  <h2 className="mt-4 text-base font-semibold tracking-tight">
                    {feature.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    {feature.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>todo. — a warm-up exercise built with Next.js and Supabase.</span>
          <span>Passwords hashed. Lists isolated. No noise.</span>
        </div>
      </footer>
    </div>
  );
}
