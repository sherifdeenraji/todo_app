import { describe, expect, it } from "vitest";

import {
  DUMMY_PASSWORD_HASH,
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";

describe("password hashing", () => {
  it("produces a scrypt hash that is not the plain password", async () => {
    const hash = await hashPassword("correct horse battery staple");

    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(hash).not.toContain("correct horse battery staple");
    expect(hash.split("$")).toHaveLength(6);
  });

  it("uses a random salt for every hash", async () => {
    const first = await hashPassword("same password");
    const second = await hashPassword("same password");

    expect(first).not.toBe(second);
  });

  it("verifies the correct password", async () => {
    const hash = await hashPassword("Demo1234!");
    await expect(verifyPassword("Demo1234!", hash)).resolves.toBe(true);
  });

  it("rejects the wrong password", async () => {
    const hash = await hashPassword("Demo1234!");
    await expect(verifyPassword("demo1234!", hash)).resolves.toBe(false);
    await expect(verifyPassword("", hash)).resolves.toBe(false);
  });

  it("rejects malformed stored hashes instead of throwing", async () => {
    await expect(verifyPassword("anything", "not-a-hash")).resolves.toBe(false);
    await expect(verifyPassword("anything", "")).resolves.toBe(false);
    await expect(
      verifyPassword("anything", "scrypt$1$2$3$4$5$6"),
    ).resolves.toBe(false);
  });

  it("verifies against the dummy timing hash", async () => {
    await expect(verifyPassword("wrong", DUMMY_PASSWORD_HASH)).resolves.toBe(
      false,
    );
  });
});
