import { apiFetchSchema } from "@/lib/api/client";
import { verificationSchema } from "../schemas/verification.schema";
export function verifyIdCard(token:string){return apiFetchSchema(`/v/${encodeURIComponent(token)}`,verificationSchema,{cache:"no-store"},"company")}
