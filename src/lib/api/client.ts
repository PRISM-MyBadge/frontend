import { API_BASE_URL } from "@/config/constants";
import { clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens, type AuthRealm } from "@/lib/auth/storage";

export interface ApiError {
  statusCode: number;
  message: string;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  realm: AuthRealm = "company",
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body instanceof FormData) {
    // Let Fetch set the multipart boundary.
  } else if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  const accessToken = getAccessToken(realm);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  let response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const refreshed = await refreshTokens(realm);
    if (refreshed) {
      headers.set("Authorization", `Bearer ${getAccessToken(realm)}`);
      response = await fetch(`${API_BASE_URL}/api${path}`, {
        ...options,
        headers,
      });
    }
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload?.message ??
      (typeof payload === "string" ? payload : "The request could not be completed.");
    throw { statusCode: response.status, message } as ApiError;
  }

  return (payload?.data ?? payload) as T;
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

