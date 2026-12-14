import { describe, expect, it } from "vitest";

import { formatDate, pluralize } from "@/lib/format";

describe("pluralize", () => {
  it("uses the singular for one", () => {
    expect(pluralize(1, "item")).toBe("1 item");
  });

  it("uses the plural for zero and many", () => {
    expect(pluralize(0, "item")).toBe("0 items");
    expect(pluralize(3, "item")).toBe("3 items");
  });

  it("accepts an irregular plural", () => {
    expect(pluralize(2, "person", "people")).toBe("2 people");
  });
});

describe("formatDate", () => {
  it("formats an ISO date", () => {
    expect(formatDate("2026-12-14T10:00:00.000Z")).toMatch(/2026/);
  });

  it("returns an empty string for invalid dates", () => {
    expect(formatDate("not-a-date")).toBe("");
  });
});
