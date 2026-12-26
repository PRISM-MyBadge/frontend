import { API_BASE_URL } from "@/config/constants";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
  type AuthRealm,
} from "@/lib/auth/storage";
import type { z } from "zod";

export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

const refreshPromises: Partial<Record<AuthRealm, Promise<boolean>>> = {};

export function refreshAccessTokens(realm: AuthRealm): Promise<boolean> {
  if (refreshPromises[realm]) return refreshPromises[realm];
  const promise = refreshTokens(realm).finally(() => {
    refreshPromises[realm] = undefined;
  });
  refreshPromises[realm] = promise;
  return promise;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  realm: AuthRealm = "company",
): Promise<T> {
  const headers = new Headers(options.headers);
  if (
    !(options.body instanceof FormData) &&
    options.body &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const accessToken = getAccessToken(realm);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  let response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const refreshed = await refreshAccessTokens(realm);
    if (refreshed) {
      headers.set("Authorization", `Bearer ${getAccessToken(realm) ?? ""}`);
      response = await fetch(`${API_BASE_URL}/api${path}`, {
        ...options,
        headers,
      });
    } else {
      throw new ApiError(
        401,
        (await response.json().catch(() => null))?.message ??
          "Unauthorized. Please log in again.",
      );
    }
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      Array.isArray(payload?.message)
        ? payload.message.join(", ")
        : (payload?.message ?? "The request could not be completed."),
    );
  }

  return (payload?.data ?? payload) as T;
}

export async function apiFetchSchema<TSchema extends z.ZodType>(
  path: string,
  schema: TSchema,
  options: RequestInit = {},
  realm: AuthRealm = "company",
): Promise<z.infer<TSchema>> {
  const data = await apiFetch<unknown>(path, options, realm);
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError(
      422,
      "The server returned an unexpected response. Please try again.",
    );
  }
  return parsed.data;
}

async function refreshTokens(realm: AuthRealm): Promise<boolean> {
  const refreshToken = getRefreshToken(realm);
  if (!refreshToken) {
    clearAuthTokens(realm);
    return false;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/${realm}/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error();
    const data = payload.data ?? payload;
    setAuthTokens(realm, data.accessToken, data.refreshToken);
    return true;
  } catch {
    clearAuthTokens(realm);
    return false;
  }
}
