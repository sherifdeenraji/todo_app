import "server-only";

import { getSupabaseAdmin, reportDatabaseError } from "@/lib/db";
import {
  canEditItems,
  canManageList,
  isShareRole,
  type ListRole,
  type ShareRole,
} from "@/lib/permissions";

type ListRecord = {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
};

type MembershipRecord = {
  list_id: string;
  role: string;
  created_at: string;
};

type UserRecord = {
  id: string;
  email: string;
};

type ItemRecord = {
  id: string;
  list_id: string;
  text: string;
  done: boolean;
  position: number;
  created_at: string;
  updated_at: string;
};

export type ItemDTO = {
  id: string;
  text: string;
  done: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type ListMemberDTO = {
  id: string;
  email: string;
  role: ShareRole;
  addedAt: string;
};

export type ListSummary = {
  id: string;
  name: string;
  role: ListRole;
  isShared: boolean;
  ownerEmail: string;
  openCount: number;
  totalCount: number;
  updatedAt: string;
};

export type ListDetail = {
  id: string;
  name: string;
  role: ListRole;
  ownerEmail: string;
  items: ItemDTO[];
  members: ListMemberDTO[];
  openCount: number;
  doneCount: number;
  totalCount: number;
  canEdit: boolean;
  canManage: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ListAccess = {
  list: ListRecord;
  role: ListRole;
};

export type ItemAccess = {
  item: ItemRecord;
  list: ListRecord;
  role: ListRole;
};

function asRole(value: string): ListRole | null {
  if (value === "owner" || value === "editor" || value === "viewer") {
    return value;
  }
  return null;
}

function sortByUpdatedAt<T extends { updatedAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

async function getOwnerEmails(ownerIds: string[]): Promise<Map<string, string>> {
  if (ownerIds.length === 0) {
    return new Map();
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("users")
    .select("id, email")
    .in("id", ownerIds);

  if (error) {
    reportDatabaseError("load list owners", error);
    throw new Error("Could not load your lists.");
  }

  return new Map(
    ((data ?? []) as UserRecord[]).map((user) => [user.id, user.email]),
  );
}

async function getItemCounts(
  listIds: string[],
): Promise<Map<string, { open: number; total: number }>> {
  const counts = new Map<string, { open: number; total: number }>();

  if (listIds.length === 0) {
    return counts;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("items")
    .select("list_id, done")
    .in("list_id", listIds);

  if (error) {
    reportDatabaseError("load item counts", error);
    throw new Error("Could not load your lists.");
  }

  for (const row of (data ?? []) as { list_id: string; done: boolean }[]) {
    const current = counts.get(row.list_id) ?? { open: 0, total: 0 };
    current.total += 1;
    if (!row.done) {
      current.open += 1;
    }
    counts.set(row.list_id, current);
  }

  return counts;
}

export async function getListsForUser(userId: string): Promise<{
  owned: ListSummary[];
  shared: ListSummary[];
}> {
  const supabase = getSupabaseAdmin();

  const [membershipResult, ownedResult] = await Promise.all([
    supabase
      .from("list_members")
      .select("list_id, role")
      .eq("user_id", userId),
    supabase
      .from("lists")
      .select("id, name, owner_id, created_at, updated_at")
      .eq("owner_id", userId),
  ]);

  if (membershipResult.error) {
    reportDatabaseError("load memberships", membershipResult.error);
    throw new Error("Could not load your lists.");
  }

  if (ownedResult.error) {
    reportDatabaseError("load owned lists", ownedResult.error);
    throw new Error("Could not load your lists.");
  }

  const memberships = (membershipResult.data ?? []) as MembershipRecord[];
  const ownedLists = (ownedResult.data ?? []) as ListRecord[];

  const membershipByList = new Map(
    memberships.map((membership) => [membership.list_id, membership]),
  );
  const sharedIds = memberships.map((membership) => membership.list_id);

  let sharedLists: ListRecord[] = [];
  if (sharedIds.length > 0) {
    const { data, error } = await supabase
      .from("lists")
      .select("id, name, owner_id, created_at, updated_at")
      .in("id", sharedIds);

    if (error) {
      reportDatabaseError("load shared lists", error);
      throw new Error("Could not load your lists.");
    }

    sharedLists = (data ?? []) as ListRecord[];
  }

  const allLists = [...ownedLists, ...sharedLists];
  const ownerEmails = await getOwnerEmails(
    [...new Set(allLists.map((list) => list.owner_id))],
  );
  const counts = await getItemCounts(allLists.map((list) => list.id));

  const toSummary = (list: ListRecord, role: ListRole): ListSummary => {
    const count = counts.get(list.id) ?? { open: 0, total: 0 };
    return {
      id: list.id,
      name: list.name,
      role,
      isShared: role !== "owner",
      ownerEmail: ownerEmails.get(list.owner_id) ?? "",
      openCount: count.open,
      totalCount: count.total,
      updatedAt: list.updated_at,
    };
  };

  const owned = sortByUpdatedAt(
    ownedLists.map((list) => toSummary(list, "owner")),
  );

  const shared = sortByUpdatedAt(
    sharedLists.map((list) => {
      const role = asRole(membershipByList.get(list.id)?.role ?? "");
      return toSummary(list, role ?? "viewer");
    }),
  );

  return { owned, shared };
}

export async function getListAccess(
  listId: string,
  userId: string,
): Promise<ListAccess | null> {
  const supabase = getSupabaseAdmin();
  const { data: listData, error: listError } = await supabase
    .from("lists")
    .select("id, name, owner_id, created_at, updated_at")
    .eq("id", listId)
    .maybeSingle();

  if (listError) {
    reportDatabaseError("load list", listError);
    throw new Error("Could not load that list.");
  }

  const list = listData as ListRecord | null;
  if (!list) {
    return null;
  }

  if (list.owner_id === userId) {
    return { list, role: "owner" };
  }

  const { data: membership, error: membershipError } = await supabase
    .from("list_members")
    .select("role")
    .eq("list_id", listId)
    .eq("user_id", userId)
    .maybeSingle();

  if (membershipError) {
    reportDatabaseError("load list membership", membershipError);
    throw new Error("Could not load that list.");
  }

  const role = membership ? asRole(membership.role) : null;
  if (!role || role === "owner") {
    return null;
  }

  return { list, role };
}

export async function getListMembers(
  listId: string,
): Promise<ListMemberDTO[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("list_members")
    .select("user_id, role, created_at")
    .eq("list_id", listId)
    .order("created_at", { ascending: true });

  if (error) {
    reportDatabaseError("load list members", error);
    throw new Error("Could not load the people on this list.");
  }

  const members = (data ?? []) as {
    user_id: string;
    role: string;
    created_at: string;
  }[];

  if (members.length === 0) {
    return [];
  }

  const { data: users, error: usersError } = await supabase
    .from("users")
    .select("id, email")
    .in(
      "id",
      members.map((member) => member.user_id),
    );

  if (usersError) {
    reportDatabaseError("load list member emails", usersError);
    throw new Error("Could not load the people on this list.");
  }

  const emailById = new Map(
    ((users ?? []) as UserRecord[]).map((user) => [user.id, user.email]),
  );

  return members.flatMap((member) => {
    const role = asRole(member.role);
    const email = emailById.get(member.user_id);

    if (!role || role === "owner" || !email || !isShareRole(role)) {
      return [];
    }

    return [
      {
        id: member.user_id,
        email,
        role,
        addedAt: member.created_at,
      },
    ];
  });
}

export async function getListDetail(
  listId: string,
  userId: string,
): Promise<ListDetail | null> {
  const access = await getListAccess(listId, userId);
  if (!access) {
    return null;
  }

  const supabase = getSupabaseAdmin();

  const [ownerResult, itemsResult] = await Promise.all([
    supabase
      .from("users")
      .select("id, email")
      .eq("id", access.list.owner_id)
      .maybeSingle(),
    supabase
      .from("items")
      .select("id, list_id, text, done, position, created_at, updated_at")
      .eq("list_id", listId)
      .order("done", { ascending: true })
      .order("position", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (ownerResult.error) {
    reportDatabaseError("load list owner", ownerResult.error);
    throw new Error("Could not load that list.");
  }

  if (itemsResult.error) {
    reportDatabaseError("load list items", itemsResult.error);
    throw new Error("Could not load that list.");
  }

  const items = ((itemsResult.data ?? []) as ItemRecord[]).map((item) => ({
    id: item.id,
    text: item.text,
    done: item.done,
    position: item.position,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  }));

  const openCount = items.filter((item) => !item.done).length;
  const doneCount = items.length - openCount;
  const canManage = canManageList(access.role);
  const members = canManage ? await getListMembers(listId) : [];

  return {
    id: access.list.id,
    name: access.list.name,
    role: access.role,
    ownerEmail:
      (ownerResult.data as UserRecord | null)?.email ?? "Unknown account",
    items,
    members,
    openCount,
    doneCount,
    totalCount: items.length,
    canEdit: canEditItems(access.role),
    canManage,
    createdAt: access.list.created_at,
    updatedAt: access.list.updated_at,
  };
}

export async function getItemWithAccess(
  itemId: string,
  userId: string,
): Promise<ItemAccess | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("items")
    .select(
      "id, list_id, text, done, position, created_at, updated_at",
    )
    .eq("id", itemId)
    .maybeSingle();

  if (error) {
    reportDatabaseError("load item", error);
    throw new Error("Could not load that item.");
  }

  const item = data as ItemRecord | null;
  if (!item) {
    return null;
  }

  const access = await getListAccess(item.list_id, userId);
  if (!access) {
    return null;
  }

  return { item, list: access.list, role: access.role };
}
