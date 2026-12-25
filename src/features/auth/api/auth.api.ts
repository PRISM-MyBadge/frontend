import { apiFetchSchema } from "@/lib/api/client";
import type { AuthRealm } from "@/lib/auth/storage";
import { authTokensSchema, type LoginRequest } from "../schemas/auth.schema";
import { z } from "zod";

export function login(realm: AuthRealm, payload: LoginRequest) {
  return apiFetchSchema(`/auth/${realm}/login`, authTokensSchema, {
    method: "POST",
    body: JSON.stringify(payload),
  }, realm);
}

export function logout(realm: AuthRealm, refreshToken: string) {
  return apiFetchSchema(`/auth/${realm}/logout`, z.object({}).passthrough(), {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  }, realm).catch(() => undefined);
}
