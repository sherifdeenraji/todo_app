import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  errorState,
  initialActionState,
  invalidState,
  isRedirectError,
  successState,
} from "@/lib/actions/result";

describe("action state helpers", () => {
  it("starts idle", () => {
    expect(initialActionState.status).toBe("idle");
  });

  it("builds error states with optional field errors", () => {
    const state = errorState("Nope", { email: ["Required"] });

    expect(state).toEqual({
      status: "error",
      message: "Nope",
      fieldErrors: { email: ["Required"] },
    });
  });

  it("builds validation states from Zod errors", () => {
    const schema = z.object({ name: z.string().min(1, "Name is required.") });
    const result = schema.safeParse({ name: "" });

    expect(result.success).toBe(false);
    if (!result.success) {
      const state = invalidState(result.error);
      expect(state.status).toBe("error");
      expect(state.fieldErrors?.name).toContain("Name is required.");
    }
  });

  it("builds success states", () => {
    expect(successState("Saved.")).toEqual({
      status: "success",
      message: "Saved.",
    });
    expect(successState()).toEqual({ status: "success", message: undefined });
  });
});

describe("isRedirectError", () => {
  it("detects Next.js redirect errors", () => {
    expect(isRedirectError({ digest: "NEXT_REDIRECT;replace;/lists" })).toBe(
      true,
    );
  });

  it("ignores other values", () => {
    expect(isRedirectError(null)).toBe(false);
    expect(isRedirectError("NEXT_REDIRECT")).toBe(false);
    expect(isRedirectError({ digest: "NEXT_NOT_FOUND" })).toBe(false);
    expect(isRedirectError(new Error("boom"))).toBe(false);
  });
});
