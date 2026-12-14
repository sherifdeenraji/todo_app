import { describe, expect, it } from "vitest";

import {
  fieldErrorsFrom,
  itemTextSchema,
  listIdSchema,
  listNameSchema,
  loginSchema,
  shareListSchema,
  signupSchema,
  toggleItemSchema,
} from "@/lib/validation";

const validId = "c3333333-3333-4333-8333-333333333331";

describe("signup schema", () => {
  it("accepts a valid signup", () => {
    const result = signupSchema.safeParse({
      email: "person@example.com",
      password: "longenough",
      confirmPassword: "longenough",
    });

    expect(result.success).toBe(true);
  });

  it("rejects short passwords", () => {
    const result = signupSchema.safeParse({
      email: "person@example.com",
      password: "short",
      confirmPassword: "short",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrorsFrom(result.error).password?.[0]).toBe(
        "Use at least 8 characters.",
      );
    }
  });

  it("rejects mismatched passwords", () => {
    const result = signupSchema.safeParse({
      email: "person@example.com",
      password: "longenough",
      confirmPassword: "different",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrorsFrom(result.error).confirmPassword?.[0]).toBe(
        "Passwords do not match.",
      );
    }
  });

  it("rejects invalid emails", () => {
    const result = signupSchema.safeParse({
      email: "not-an-email",
      password: "longenough",
      confirmPassword: "longenough",
    });

    expect(result.success).toBe(false);
  });

  it("trims surrounding whitespace from emails", () => {
    const result = loginSchema.safeParse({
      email: "  person@example.com  ",
      password: "secret",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("person@example.com");
    }
  });
});

describe("list and item schemas", () => {
  it("trims list names and rejects blank names", () => {
    expect(listNameSchema.parse("  Errands  ")).toBe("Errands");
    expect(listNameSchema.safeParse("   ").success).toBe(false);
  });

  it("trims item text and rejects blank text", () => {
    expect(itemTextSchema.parse("  Buy milk  ")).toBe("Buy milk");
    expect(itemTextSchema.safeParse("   ").success).toBe(false);
  });

  it("rejects overlong list names and items", () => {
    expect(listNameSchema.safeParse("a".repeat(101)).success).toBe(false);
    expect(itemTextSchema.safeParse("a".repeat(501)).success).toBe(false);
  });

  it("requires uuid-shaped ids", () => {
    expect(listIdSchema.safeParse(validId).success).toBe(true);
    expect(listIdSchema.safeParse("not-a-uuid").success).toBe(false);
  });

  it("parses the boolean-like toggle value", () => {
    expect(toggleItemSchema.parse({ itemId: validId, done: "true" }).done).toBe(
      true,
    );
    expect(toggleItemSchema.parse({ itemId: validId, done: "false" }).done).toBe(
      false,
    );
  });
});

describe("share schema", () => {
  it("only allows viewer and editor roles", () => {
    expect(
      shareListSchema.safeParse({
        listId: validId,
        email: "friend@example.com",
        role: "viewer",
      }).success,
    ).toBe(true);

    expect(
      shareListSchema.safeParse({
        listId: validId,
        email: "friend@example.com",
        role: "owner",
      }).success,
    ).toBe(false);
  });
});
