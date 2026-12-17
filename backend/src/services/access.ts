export type Permission = "owner" | "viewer" | "editor";

export function canRead(role: Permission | null): boolean {
  return role === "owner" || role === "viewer" || role === "editor";
}
export function canEdit(role: Permission | null): boolean {
  return role === "owner" || role === "editor";
}
export function canManageSharing(role: Permission | null): boolean {
  return role === "owner";
}
export function canDelete(role: Permission | null): boolean {
  return role === "owner";
}
