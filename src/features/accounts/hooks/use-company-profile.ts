"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCompanyProfile,
  updateCompanyLogo,
  updateCompanyProfile,
} from "../api/account.api";
import { accountKeys } from "../api/account.query";

export function useCompanyProfile() {
  return useQuery({
    queryKey: accountKeys.companyProfile,
    queryFn: getCompanyProfile,
  });
}

export function useUpdateCompanyProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updateCompanyProfile,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: accountKeys.companyProfile });
    },
  });
}

export function useUpdateCompanyLogo() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updateCompanyLogo,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: accountKeys.companyProfile }),
        client.invalidateQueries({ queryKey: ["company-me"] }),
      ]);
    },
  });
}
