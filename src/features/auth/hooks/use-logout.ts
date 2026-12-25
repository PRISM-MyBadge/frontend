"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  clearAuthTokens,
  getRefreshToken,
  type AuthRealm,
} from "@/lib/auth/storage";
import { logout } from "../api/auth.api";

export function useLogout(realm: AuthRealm) {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const refreshToken = getRefreshToken(realm);
      if (refreshToken) await logout(realm, refreshToken);
    },
    onSettled: () => {
      clearAuthTokens(realm);
      void queryClient.clear();
      router.replace(
        realm === "company" ? "/company/login" : "/platform/login",
      );
    },
  });
}
