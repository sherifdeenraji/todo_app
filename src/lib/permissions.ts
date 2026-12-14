export type ListRole = "owner" | "editor" | "viewer";
export type ShareRole = Exclude<ListRole, "owner">;

export function canViewList(role: ListRole | null): boolean {
  return role === "owner" || role === "editor" || role === "viewer";
}

export function canEditItems(role: ListRole | null): boolean {
  return role === "owner" || role === "editor";
}

export function canManageList(role: ListRole | null): boolean {
  return role === "owner";
}

export function isShareRole(value: unknown): value is ShareRole {
  return value === "editor" || value === "viewer";
}

export function roleLabel(role: ListRole): string {
  switch (role) {
    case "owner":
      return "Owner";
    case "editor":
      return "Editor";
    case "viewer":
      return "Viewer";
  }
}
