import Link from "next/link";
import type { ReactNode } from "react";

import { CheckIcon, ListIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";

function Brand() {
  return (
    <Link
      className="inline-flex items-center gap-2 rounded-full text-sm font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      href="/"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-accent text-accent-foreground shadow-sm">
        <CheckIcon size={17} />
      </span>
      todo.
    </Link>
  );
}

function PreviewList() {
  return (
    <div
      aria-hidden="true"
      className="mt-10 w-full max-w-sm rounded-2xl border border-border bg-surface p-5 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.35)]"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
            This week
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight">
            Launch checklist
          </h2>
        </div>
        <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-muted">
          3 open
        </span>
      </div>
      <ul className="mt-5 space-y-3 text-sm">
        <li className="flex items-center gap-3 text-muted line-through">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <CheckIcon size={12} />
          </span>
          Draft the project brief
        </li>
        <li className="flex items-center gap-3">
          <span className="h-5 w-5 rounded-full border border-border" />
          Share the plan with the team
        </li>
        <li className="flex items-center gap-3">
          <span className="h-5 w-5 rounded-full border border-border" />
          Book the kickoff room
        </li>
        <li className="flex items-center gap-3">
          <span className="h-5 w-5 rounded-full border border-border" />
          Review the first milestone
        </li>
      </ul>
      <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted">
        <ListIcon size={14} />
        Private to you, shared only when you choose.
      </div>
    </div>
  );
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-surface-muted p-10 lg:flex">
        <Brand />
        <div className="max-w-md">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
            A smaller, calmer todo app
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-balance">
            Make room for what matters.
          </h1>
          <p className="mt-4 text-base leading-7 text-muted">
            Keep a clean list, share it with the people who need it, and see
            exactly what is left.
          </p>
          <PreviewList />
        </div>
        <p className="text-xs text-muted">
          Built with Next.js and Supabase.
        </p>
      </div>

      <div className="relative flex min-h-dvh flex-col px-5 py-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Brand />
          </div>
          <ThemeToggle />
        </div>
        <main
          className="flex flex-1 items-center justify-center py-10"
          id="main"
        >
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <p className="text-center text-xs text-muted lg:text-right">
          Your lists stay private to your account.
        </p>
      </div>
    </div>
  );
}
