import { describe, expect, it } from "vitest";

import {
  SESSION_TTL_MS,
  generateSessionToken,
  hashSessionToken,
  sessionExpiryFromNow,
} from "@/lib/auth/session-token";

describe("session tokens", () => {
  it("generates unpredictable, URL-safe tokens", () => {
    const first = generateSessionToken();
    const second = generateSessionToken();

    expect(first).not.toBe(second);
    expect(first).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(first.length).toBeGreaterThanOrEqual(40);
  });

  it("hashes tokens to a stable sha-256 hex digest", () => {
    const token = "a-known-token";
    const hash = hashSessionToken(token);

    expect(hash).toBe(hashSessionToken(token));
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toBe(token);
  });

  it("expires sessions 30 days in the future", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const expiry = sessionExpiryFromNow(now.getTime());

    expect(expiry.getTime() - now.getTime()).toBe(SESSION_TTL_MS);
    expect(SESSION_TTL_MS).toBe(30 * 24 * 60 * 60 * 1000);
  });
});
