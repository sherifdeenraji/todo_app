import { describe, expect, it } from "vitest";

import {
  canEditItems,
  canManageList,
  canViewList,
  isShareRole,
  roleLabel,
} from "@/lib/permissions";

describe("permissions", () => {
  it("lets owners do everything", () => {
    expect(canViewList("owner")).toBe(true);
    expect(canEditItems("owner")).toBe(true);
    expect(canManageList("owner")).toBe(true);
  });

  it("lets editors change items but not the list", () => {
    expect(canViewList("editor")).toBe(true);
    expect(canEditItems("editor")).toBe(true);
    expect(canManageList("editor")).toBe(false);
  });

  it("gives viewers read-only access", () => {
    expect(canViewList("viewer")).toBe(true);
    expect(canEditItems("viewer")).toBe(false);
    expect(canManageList("viewer")).toBe(false);
  });

  it("denies everyone without a role", () => {
    expect(canViewList(null)).toBe(false);
    expect(canEditItems(null)).toBe(false);
    expect(canManageList(null)).toBe(false);
  });

  it("only accepts viewer and editor share roles", () => {
    expect(isShareRole("viewer")).toBe(true);
    expect(isShareRole("editor")).toBe(true);
    expect(isShareRole("owner")).toBe(false);
    expect(isShareRole("admin")).toBe(false);
    expect(isShareRole(null)).toBe(false);
  });

  it("labels roles for the UI", () => {
    expect(roleLabel("owner")).toBe("Owner");
    expect(roleLabel("editor")).toBe("Editor");
    expect(roleLabel("viewer")).toBe("Viewer");
  });
});
