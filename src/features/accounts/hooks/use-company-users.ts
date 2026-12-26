"use client";

import { useQuery } from "@tanstack/react-query";
import { getCompanyUsers, type CompanyUsersQuery } from "../api/account.api";
import { accountKeys } from "../api/account.query";

export function useCompanyUsers(query: CompanyUsersQuery) {
  return useQuery({
    queryKey: accountKeys.companyUsers(query),
    queryFn: () => getCompanyUsers(query),
  });
}
