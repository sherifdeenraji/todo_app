"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { login } from "@/app/actions/auth";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/actions/result";

export function LoginForm() {
  const [state, formAction] = useActionState(login, initialActionState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function fillDemoCredentials() {
    setEmail("demo@example.com");
    setPassword("Demo1234!");
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
          Welcome back
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Log in to your lists
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Pick up where you left off. New here?{" "}
          <Link
            className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            href="/signup"
          >
            Create an account
          </Link>
          .
        </p>
      </div>

      {state.status === "error" && state.message ? (
        <div
          className="mb-5 rounded-xl border border-danger/30 bg-danger/5 px-3.5 py-3 text-sm text-danger"
          role="alert"
        >
          {state.message}
        </div>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <Field
          autoComplete="email"
          error={state.fieldErrors?.email?.[0]}
          id="email"
          label="Email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          type="email"
          value={email}
        />
        <Field
          autoComplete="current-password"
          error={state.fieldErrors?.password?.[0]}
          id="password"
          label="Password"
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Your password"
          type="password"
          value={password}
        />
        <SubmitButton className="w-full" pendingText="Signing in…" size="lg">
          Log in
        </SubmitButton>
      </form>

      <div className="mt-6 rounded-xl border border-border bg-surface-muted/60 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Demo account
            </p>
            <p className="mt-1 text-sm text-foreground">
              demo@example.com · Demo1234!
            </p>
          </div>
          <button
            className="shrink-0 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            onClick={fillDemoCredentials}
            type="button"
          >
            Fill
          </button>
        </div>
      </div>
    </div>
  );
}
