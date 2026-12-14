import Link from "next/link";

import { logout } from "@/app/actions/auth";
import { CheckIcon, ListIcon, LogOutIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonClass } from "@/components/ui/button";
import type { SessionUser } from "@/lib/auth/session";

export function AppHeader({ user }: { user: SessionUser }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <div className="flex items-center gap-2 sm:gap-5">
          <Link
            className="inline-flex items-center gap-2 rounded-full text-sm font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/lists"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-accent text-accent-foreground shadow-sm">
              <CheckIcon size={17} />
            </span>
            <span className="hidden sm:inline">todo.</span>
          </Link>
          <nav aria-label="Main">
            <Link
              className={buttonClass({
                variant: "ghost",
                size: "sm",
                className: "gap-2",
              })}
              href="/lists"
            >
              <ListIcon size={16} />
              <span className="hidden sm:inline">All lists</span>
              <span className="sm:hidden">Lists</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <span
            className="hidden max-w-[18rem] truncate text-xs text-muted md:inline"
            title={user.email}
          >
            {user.email}
          </span>
          <ThemeToggle />
          <form action={logout}>
            <button
              aria-label="Log out"
              className={buttonClass({
                variant: "ghost",
                size: "sm",
                className: "gap-2",
              })}
              title="Log out"
              type="submit"
            >
              <LogOutIcon size={16} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
