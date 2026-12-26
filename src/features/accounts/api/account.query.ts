import type { CompanyUsersQuery } from "./account.api";

export const accountKeys = {
  companyUsers: (query: CompanyUsersQuery) => ["company-users", query] as const,
  companyProfile: ["company-profile"] as const,
  platformProfile: ["platform-profile"] as const,
};
