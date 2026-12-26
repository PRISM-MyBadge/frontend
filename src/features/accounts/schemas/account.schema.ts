import { z } from "zod";

export const companyUserSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["OWNER", "ADMIN"]),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const companyUsersResponseSchema = z.object({
  data: z.array(companyUserSchema),
  meta: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export const companyProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  logoUrl: z.string().nullable(),
  status: z.string(),
  screeningStatus: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const updatedCompanyProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  logoUrl: z.string().nullable(),
  status: z.string(),
  screeningStatus: z.string(),
  updatedAt: z.string(),
});

export const platformProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.string(),
  createdAt: z.string(),
});

export const updatedPlatformProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.string(),
  updatedAt: z.string(),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters").max(128),
  role: z.literal("ADMIN").default("ADMIN"),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(100),
  role: z.literal("ADMIN"),
});

export const companyProfileUpdateSchema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(150),
  email: z.union([z.literal(""), z.string().email("Enter a valid email address")]),
  phone: z.string().max(30),
  website: z.union([z.literal(""), z.string().url("Enter a complete URL")]),
});

export const platformProfileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(100),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z.string().min(8, "Use at least 8 characters").max(128),
  confirmPassword: z.string().min(1, "Confirm your new password"),
}).refine((value) => value.newPassword === value.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(8, "Use at least 8 characters").max(128),
  confirmPassword: z.string().min(1, "Confirm your new password"),
}).refine((value) => value.newPassword === value.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export type CompanyUser = z.infer<typeof companyUserSchema>;
export type CompanyProfile = z.infer<typeof companyProfileSchema>;
export type PlatformProfile = z.infer<typeof platformProfileSchema>;
export type CompanyUsersResponse = z.infer<typeof companyUsersResponseSchema>;
export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type UserCreateFormInput = z.input<typeof userCreateSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
export type CompanyProfileUpdateInput = z.infer<typeof companyProfileUpdateSchema>;
export type PlatformProfileUpdateInput = z.infer<typeof platformProfileUpdateSchema>;
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
