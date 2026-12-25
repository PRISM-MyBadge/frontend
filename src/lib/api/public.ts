import { API_BASE_URL } from "@/config/constants";
import type { ApiResponse, VerificationResponse } from "@/types/api";

export async function verifyIdCard(token: string): Promise<VerificationResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v/${encodeURIComponent(token)}`, {
    cache: "no-store",
  });
  const payload = (await response.json()) as ApiResponse<VerificationResponse>;
  if (!response.ok) throw new Error(payload.message || "Verification could not be completed.");
  return payload.data;
}
