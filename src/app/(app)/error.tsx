"use client";

import { useEffect } from "react";

import { buttonClass } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
        !
      </span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
        The page could not load. Check your connection and try again. If it
        keeps happening, the database may be unavailable.
      </p>
      <button
        className={buttonClass({ className: "mt-6" })}
        onClick={reset}
        type="button"
      >
        Try again
      </button>
    </div>
  );
}
