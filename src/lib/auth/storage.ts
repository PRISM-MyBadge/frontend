/**
 * Token persistence. Keys are scoped per realm so a company session and a
 * platform session never collide in the same browser.
 */

export type AuthRealm = "company" | "platform";

function accessKey(realm: AuthRealm) {
  return `prism_${realm}_access_token`;
}

function refreshKey(realm: AuthRealm) {
  return `prism_${realm}_refresh_token`;
}

export function setAuthTokens(
  realm: AuthRealm,
  accessToken: string,
  refreshToken: string,
) {
  try {
    localStorage.setItem(accessKey(realm), accessToken);
    localStorage.setItem(refreshKey(realm), refreshToken);
  } catch {
    // Storage unavailable (private mode); session will not persist.
  }
}

export function getAccessToken(realm: AuthRealm): string | null {
  try {
    return localStorage.getItem(accessKey(realm));
  } catch {
    return null;
  }
}

export function getRefreshToken(realm: AuthRealm): string | null {
  try {
    return localStorage.getItem(refreshKey(realm));
  } catch {
    return null;
  }
}

export function clearAuthTokens(realm: AuthRealm) {
  try {
    localStorage.removeItem(accessKey(realm));
    localStorage.removeItem(refreshKey(realm));
  } catch {
    // Ignore storage failures on logout.
  }
}
