"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getPlatformProfile, updatePlatformProfile } from "../api/account.api";
import { accountKeys } from "../api/account.query";

export function usePlatformProfile() {
  return useQuery({
    queryKey: accountKeys.platformProfile,
    queryFn: getPlatformProfile,
  });
}

export function useUpdatePlatformProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: updatePlatformProfile,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: accountKeys.platformProfile });
    },
  });
}
