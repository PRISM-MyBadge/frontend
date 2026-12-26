import { apiFetch, apiFetchSchema } from "@/lib/api/client";
import type { AuthRealm } from "@/lib/auth/storage";
import {
  companyProfileSchema,
  updatedCompanyProfileSchema,
  companyUserSchema,
  companyUsersResponseSchema,
  platformProfileSchema,
  updatedPlatformProfileSchema,
  type CompanyProfileUpdateInput,
  type PlatformProfileUpdateInput,
  type UserCreateInput,
  type UserUpdateInput,
} from "../schemas/account.schema";

export interface CompanyUsersQuery {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
}

export function getCompanyUsers(query: CompanyUsersQuery) {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.search) params.set("search", query.search);
  if (query.isActive !== undefined) params.set("isActive", String(query.isActive));
  return apiFetchSchema(`/company-users?${params}`, companyUsersResponseSchema);
}

export function createCompanyUser(payload: UserCreateInput) {
  return apiFetchSchema("/company-users", companyUserSchema, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCompanyUser(id: string, payload: UserUpdateInput) {
  return apiFetchSchema(`/company-users/${id}`, companyUserSchema, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function changeCompanyUserStatus(id: string, isActive: boolean) {
  return apiFetchSchema(`/company-users/${id}/change-status`, companyUserSchema, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export function getCompanyProfile() {
  return apiFetchSchema("/company/profile", companyProfileSchema);
}

export function updateOwnCompanyProfile(name: string) {
  return apiFetch("/company-users/me", {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export function sendCompanyUserPasswordReset(id: string) {
  return apiFetch(`/company-users/${id}/password-reset`, {
    method: "POST",
  });
}

export function updateCompanyProfile(payload: CompanyProfileUpdateInput) {
  return apiFetchSchema("/company/profile", updatedCompanyProfileSchema, {
    method: "PATCH",
    body: JSON.stringify({
      name: payload.name,
      email: payload.email || null,
      phone: payload.phone || null,
      website: payload.website || null,
    }),
  });
}

export function updateCompanyLogo(file: File) {
  const body = new FormData();
  body.set("logo", file);
  return apiFetch("/company/profile/logo", { method: "PATCH", body });
}

export function getPlatformProfile() {
  return apiFetchSchema("/platform/profile", platformProfileSchema, {}, "platform");
}

export function updatePlatformProfile(payload: PlatformProfileUpdateInput) {
  return apiFetchSchema("/platform/profile", updatedPlatformProfileSchema, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }, "platform");
}

export function changePassword(
  realm: AuthRealm,
  payload: { currentPassword: string; newPassword: string; confirmPassword: string },
) {
  return apiFetch(`/auth/${realm}/change-password`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }, realm);
}

export function requestPasswordReset(realm: AuthRealm, email: string) {
  return apiFetch(`/auth/${realm}/forgot-password`, {
    method: "POST",
    body: JSON.stringify({ email }),
  }, realm);
}

export function resetPassword(
  realm: AuthRealm,
  token: string,
  payload: { newPassword: string; confirmPassword: string },
) {
  return apiFetch(`/auth/${realm}/reset-password`, {
    method: "POST",
    body: JSON.stringify({ token, ...payload }),
  }, realm);
}
