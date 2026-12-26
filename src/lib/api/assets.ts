import { API_BASE_URL } from "@/config/constants";

export function getApiAssetUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path, API_BASE_URL).toString();
}
