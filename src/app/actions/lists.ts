"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  errorState,
  invalidState,
  successState,
  type ActionState,
} from "@/lib/actions/result";
import { requireUser } from "@/lib/auth/require-user";
import { getListAccess } from "@/lib/data/lists";
import { findUserByEmail } from "@/lib/data/users";
import { getSupabaseAdmin, reportDatabaseError } from "@/lib/db";
import {
  listIdSchema,
  listNameSchema,
  removeMemberSchema,
  shareListSchema,
  updateMemberSchema,
} from "@/lib/validation";

function revalidateList(listId: string): void {
  revalidatePath("/lists");
  revalidatePath(`/lists/${listId}`);
}

export async function createList(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = listNameSchema.safeParse(formData.get("name"));

  if (!parsed.success) {
    return invalidState(parsed.error);
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("lists")
    .insert({ owner_id: user.id, name: parsed.data })
    .select("id")
    .single();

  if (error) {
    reportDatabaseError("create list", error);
    return errorState("We could not create that list. Please try again.");
  }

  revalidatePath("/lists");
  redirect(`/lists/${data.id}`);
}

export async function renameList(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const listId = listIdSchema.safeParse(formData.get("listId"));
  const name = listNameSchema.safeParse(formData.get("name"));

  if (!listId.success) {
    return invalidState(listId.error);
  }

  if (!name.success) {
    return invalidState(name.error);
  }

  const access = await getListAccess(listId.data, user.id);
  if (!access || access.role !== "owner") {
    return errorState("You do not have permission to rename this list.");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("lists")
    .update({ name: name.data })
    .eq("id", listId.data)
    .eq("owner_id", user.id);

  if (error) {
    reportDatabaseError("rename list", error);
    return errorState("We could not rename that list. Please try again.");
  }

  revalidateList(listId.data);
  return successState("List renamed.");
}

export async function deleteList(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const listId = listIdSchema.safeParse(formData.get("listId"));

  if (!listId.success) {
    return invalidState(listId.error);
  }

  const access = await getListAccess(listId.data, user.id);
  if (!access || access.role !== "owner") {
    return errorState("You do not have permission to delete this list.");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("lists")
    .delete()
    .eq("id", listId.data)
    .eq("owner_id", user.id);

  if (error) {
    reportDatabaseError("delete list", error);
    return errorState("We could not delete that list. Please try again.");
  }

  revalidatePath("/lists");
  redirect("/lists");
}

export async function shareList(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = shareListSchema.safeParse({
    listId: formData.get("listId"),
    email: formData.get("email"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return invalidState(parsed.error);
  }

  const access = await getListAccess(parsed.data.listId, user.id);
  if (!access || access.role !== "owner") {
    return errorState("You do not have permission to share this list.");
  }

  const email = parsed.data.email.toLowerCase();
  const target = await findUserByEmail(email);

  if (!target) {
    return errorState(
      "No account uses that email yet. Ask them to sign up first.",
      { email: ["No account found with this email."] },
    );
  }

  if (target.id === user.id) {
    return errorState("You already own this list.", {
      email: ["Enter someone else's email."],
    });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("list_members").upsert(
    {
      list_id: parsed.data.listId,
      user_id: target.id,
      role: parsed.data.role,
    },
    { onConflict: "list_id,user_id" },
  );

  if (error) {
    reportDatabaseError("share list", error);
    return errorState("We could not share that list. Please try again.");
  }

  revalidateList(parsed.data.listId);
  return successState(
    `Shared with ${target.email} as ${parsed.data.role === "editor" ? "an editor" : "a viewer"}.`,
  );
}

export async function updateMemberRole(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = updateMemberSchema.safeParse({
    listId: formData.get("listId"),
    memberId: formData.get("memberId"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return invalidState(parsed.error);
  }

  if (parsed.data.memberId === user.id) {
    return errorState("The list owner's role cannot be changed.");
  }

  const access = await getListAccess(parsed.data.listId, user.id);
  if (!access || access.role !== "owner") {
    return errorState("You do not have permission to change this share.");
  }

  const supabase = getSupabaseAdmin();
  const { data: member, error: memberError } = await supabase
    .from("list_members")
    .select("user_id")
    .eq("list_id", parsed.data.listId)
    .eq("user_id", parsed.data.memberId)
    .maybeSingle();

  if (memberError) {
    reportDatabaseError("load list member", memberError);
    return errorState("We could not update that share. Please try again.");
  }

  if (!member) {
    return errorState("That person is no longer on this list.");
  }

  const { error } = await supabase
    .from("list_members")
    .update({ role: parsed.data.role })
    .eq("list_id", parsed.data.listId)
    .eq("user_id", parsed.data.memberId);

  if (error) {
    reportDatabaseError("update member role", error);
    return errorState("We could not update that share. Please try again.");
  }

  revalidateList(parsed.data.listId);
  return successState("Access updated.");
}

export async function removeMember(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = removeMemberSchema.safeParse({
    listId: formData.get("listId"),
    memberId: formData.get("memberId"),
  });

  if (!parsed.success) {
    return invalidState(parsed.error);
  }

  const access = await getListAccess(parsed.data.listId, user.id);
  if (!access || access.role !== "owner") {
    return errorState("You do not have permission to change this share.");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("list_members")
    .delete()
    .eq("list_id", parsed.data.listId)
    .eq("user_id", parsed.data.memberId);

  if (error) {
    reportDatabaseError("remove list member", error);
    return errorState("We could not remove that person. Please try again.");
  }

  revalidateList(parsed.data.listId);
  return successState("Access removed.");
}
