"use client";

import { useMutation } from "@tanstack/react-query";
import { login } from "../api/auth.api";
import { setAuthTokens, type AuthRealm } from "@/lib/auth/storage";
import type { LoginRequest } from "../schemas/auth.schema";

export function useLogin(realm: AuthRealm) {
  return useMutation({
    mutationFn: (payload: LoginRequest) => login(realm, payload),
    onSuccess: (tokens) => {
      setAuthTokens(realm, tokens.accessToken, tokens.refreshToken);
    },
  });
}
