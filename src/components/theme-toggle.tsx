"use client";

import { MoonIcon, SunIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  function toggleTheme() {
    const next = document.documentElement.classList.contains("dark")
      ? "light"
      : "dark";

    document.documentElement.classList.toggle("dark", next === "dark");

    try {
      localStorage.setItem("theme", next);
    } catch {
      // localStorage can be unavailable in private modes; the toggle still works.
    }
  }

  return (
    <button
      aria-label="Toggle dark mode"
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      onClick={toggleTheme}
      title="Toggle dark mode"
      type="button"
    >
      <MoonIcon className="dark:hidden" size={18} />
      <SunIcon className="hidden dark:block" size={18} />
    </button>
  );
}
