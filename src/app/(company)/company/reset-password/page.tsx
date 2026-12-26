import { ResetPasswordPageContent } from "@/features/accounts/components/password-recovery-pages";
import { Suspense } from "react";

export default function CompanyResetPasswordPage() {
  return <Suspense fallback={<main className="loading-screen"><div className="spinner" /></main>}><ResetPasswordPageContent realm="company" /></Suspense>;
}
