import { describe, expect, it } from "vitest";
import { canRead, canEdit, canManageSharing, canDelete } from "./access";

describe("document access policy", () => {
  it("allows owners to read, edit, share, and delete", () => {
    expect(canRead("owner")).toBe(true);
    expect(canEdit("owner")).toBe(true);
    expect(canManageSharing("owner")).toBe(true);
    expect(canDelete("owner")).toBe(true);
  });
  it("allows viewers to read but not modify or manage", () => {
    expect(canRead("viewer")).toBe(true);
    expect(canEdit("viewer")).toBe(false);
    expect(canManageSharing("viewer")).toBe(false);
    expect(canDelete("viewer")).toBe(false);
  });
  it("allows editors to read and edit but not share or delete", () => {
    expect(canRead("editor")).toBe(true);
    expect(canEdit("editor")).toBe(true);
    expect(canManageSharing("editor")).toBe(false);
    expect(canDelete("editor")).toBe(false);
  });
  it("denies users with no role", () => {
    expect(canRead(null)).toBe(false);
    expect(canEdit(null)).toBe(false);
    expect(canDelete(null)).toBe(false);
  });
});
