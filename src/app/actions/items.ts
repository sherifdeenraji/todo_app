"use server";

import { revalidatePath } from "next/cache";

import {
  errorState,
  invalidState,
  successState,
  type ActionState,
} from "@/lib/actions/result";
import { requireUser } from "@/lib/auth/require-user";
import {
  getItemWithAccess,
  getListAccess,
} from "@/lib/data/lists";
import { getSupabaseAdmin, reportDatabaseError } from "@/lib/db";
import { canEditItems } from "@/lib/permissions";
import {
  itemIdSchema,
  itemTextSchema,
  listIdSchema,
  toggleItemSchema,
} from "@/lib/validation";

function revalidateList(listId: string): void {
  revalidatePath("/lists");
  revalidatePath(`/lists/${listId}`);
}

export async function addItem(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const listId = listIdSchema.safeParse(formData.get("listId"));
  const text = itemTextSchema.safeParse(formData.get("text"));

  if (!listId.success) {
    return invalidState(listId.error);
  }

  if (!text.success) {
    return invalidState(text.error);
  }

  const access = await getListAccess(listId.data, user.id);
  if (!access || !canEditItems(access.role)) {
    return errorState("You do not have permission to add items here.");
  }

  const supabase = getSupabaseAdmin();
  const { data: lastItem, error: positionError } = await supabase
    .from("items")
    .select("position")
    .eq("list_id", listId.data)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (positionError) {
    reportDatabaseError("read last item position", positionError);
    return errorState("We could not add that item. Please try again.");
  }

  const position = ((lastItem as { position: number } | null)?.position ?? -1) + 1;

  const { error } = await supabase.from("items").insert({
    list_id: listId.data,
    text: text.data,
    position,
  });

  if (error) {
    reportDatabaseError("add item", error);
    return errorState("We could not add that item. Please try again.");
  }

  revalidateList(listId.data);
  return successState("Item added.");
}

export async function updateItemText(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const itemId = itemIdSchema.safeParse(formData.get("itemId"));
  const text = itemTextSchema.safeParse(formData.get("text"));

  if (!itemId.success) {
    return invalidState(itemId.error);
  }

  if (!text.success) {
    return invalidState(text.error);
  }

  const access = await getItemWithAccess(itemId.data, user.id);
  if (!access || !canEditItems(access.role)) {
    return errorState("You do not have permission to edit that item.");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("items")
    .update({ text: text.data })
    .eq("id", itemId.data)
    .eq("list_id", access.item.list_id);

  if (error) {
    reportDatabaseError("update item text", error);
    return errorState("We could not save that item. Please try again.");
  }

  revalidateList(access.item.list_id);
  return successState("Item updated.");
}

export async function toggleItem(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = toggleItemSchema.safeParse({
    itemId: formData.get("itemId"),
    done: formData.get("done"),
  });

  if (!parsed.success) {
    return invalidState(parsed.error);
  }

  const access = await getItemWithAccess(parsed.data.itemId, user.id);
  if (!access || !canEditItems(access.role)) {
    return errorState("You do not have permission to change that item.");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("items")
    .update({ done: parsed.data.done })
    .eq("id", parsed.data.itemId)
    .eq("list_id", access.item.list_id);

  if (error) {
    reportDatabaseError("toggle item", error);
    return errorState("We could not update that item. Please try again.");
  }

  revalidateList(access.item.list_id);
  return successState();
}

export async function deleteItem(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const itemId = itemIdSchema.safeParse(formData.get("itemId"));

  if (!itemId.success) {
    return invalidState(itemId.error);
  }

  const access = await getItemWithAccess(itemId.data, user.id);
  if (!access || !canEditItems(access.role)) {
    return errorState("You do not have permission to delete that item.");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("items")
    .delete()
    .eq("id", itemId.data)
    .eq("list_id", access.item.list_id);

  if (error) {
    reportDatabaseError("delete item", error);
    return errorState("We could not delete that item. Please try again.");
  }

  revalidateList(access.item.list_id);
  return successState();
}

export async function clearCompleted(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const listId = listIdSchema.safeParse(formData.get("listId"));

  if (!listId.success) {
    return invalidState(listId.error);
  }

  const access = await getListAccess(listId.data, user.id);
  if (!access || !canEditItems(access.role)) {
    return errorState("You do not have permission to clear items here.");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("items")
    .delete()
    .eq("list_id", listId.data)
    .eq("done", true);

  if (error) {
    reportDatabaseError("clear completed items", error);
    return errorState("We could not clear those items. Please try again.");
  }

  revalidateList(listId.data);
  return successState("Completed items cleared.");
}
