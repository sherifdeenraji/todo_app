import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .max(254, "Email is too long.")
  .email("Enter a valid email address.");

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use 128 characters or fewer.");

export const loginPasswordSchema = z
  .string()
  .min(1, "Password is required.")
  .max(128, "Use 128 characters or fewer.");

export const signupSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
});

export const listNameSchema = z
  .string()
  .trim()
  .min(1, "Give your list a name.")
  .max(100, "List names can be up to 100 characters.");

export const itemTextSchema = z
  .string()
  .trim()
  .min(1, "Write something to do.")
  .max(500, "Items can be up to 500 characters.");

export const listIdSchema = z.string().uuid("That list could not be found.");

export const itemIdSchema = z.string().uuid("That item could not be found.");

export const shareRoleSchema = z.enum(["viewer", "editor"], {
  message: "Choose viewer or editor.",
});

export const shareListSchema = z.object({
  listId: listIdSchema,
  email: emailSchema,
  role: shareRoleSchema,
});

export const updateMemberSchema = z.object({
  listId: listIdSchema,
  memberId: z.string().uuid("That person could not be found."),
  role: shareRoleSchema,
});

export const removeMemberSchema = z.object({
  listId: listIdSchema,
  memberId: z.string().uuid("That person could not be found."),
});

export const toggleItemSchema = z.object({
  itemId: itemIdSchema,
  done: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export function fieldErrorsFrom(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "form";
    fieldErrors[key] ??= [];
    fieldErrors[key].push(issue.message);
  }

  return fieldErrors;
}
