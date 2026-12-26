"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useVerification } from "@/features/verification/hooks/use-verification";
import { ErrorState, LoadingState } from "@/components/ui/feedback";
import Image from "next/image";
import { getApiAssetUrl } from "@/lib/api/assets";

export default function VerificationPage() {
  const params = useParams<{ token: string }>();
  const verification = useVerification(params.token);
  const [failedCompanyLogoUrl, setFailedCompanyLogoUrl] = useState("");
  if (verification.isLoading)
    return (
      <main className="verification-page">
        <section className="verification-card">
          <LoadingState label="Checking identity card..." />
        </section>
      </main>
    );
  if (verification.isError)
    return (
      <main className="verification-page">
        <section className="verification-card">
          <ErrorState
            message={
              (verification.error as { message?: string })?.message ??
              "Verification could not be completed."
            }
            onRetry={() => void verification.refetch()}
          />
        </section>
      </main>
    );
  const result = verification.data;
  if (!result) return null;
  const kind = result.result;
  const title =
    kind === "VERIFIED"
      ? "Identity verified"
      : kind === "COMPANY_SUSPENDED"
        ? "Company suspended"
        : kind === "EMPLOYEE_INACTIVE"
          ? "Employee inactive"
          : kind === "INVALID_ID_CARD"
            ? "Card no longer valid"
            : "Invalid verification link";

  const tone =
    kind === "VERIFIED"
      ? "verified"
      : kind === "COMPANY_SUSPENDED"
        ? "inactive"
        : kind === "EMPLOYEE_INACTIVE"
          ? "inactive"
          : "invalid";
  const statusLabel =
    kind === "VERIFIED"
      ? "ACTIVE"
      : kind === "COMPANY_SUSPENDED"
        ? "COMPANY SUSPENDED"
        : kind === "EMPLOYEE_INACTIVE"
          ? "INACTIVE"
          : "INVALID";
  const employee = "employee" in result ? result.employee : null;
  const company = "company" in result ? result.company : null;
  const companyLogoUrl = getApiAssetUrl(company?.logoUrl);
  const card = "card" in result ? result.card : null;
  return (
    <main className={`verification-page verification-${tone}`}>
      <section className="verification-card">
        <header className="verification-brand">
          <Image src="/logo.png" alt="PRISM" width={42} height={42} />
          <span className="verification-brand-name">
            <strong>PRISM</strong>
            <small>Identity Verification</small>
          </span>
          <span
            className={`verification-status-pill verification-status-${tone}`}
          >
            <i />
            {statusLabel}
          </span>
        </header>
        <div className="verification-state">
          {employee ? (
            <div className="verification-identity">
              {employee.photoUrl ? (
                <Image
                  className="verification-photo"
                  src={
                    employee.photoUrl.startsWith("http")
                      ? employee.photoUrl
                      : `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"}${employee.photoUrl}`
                  }
                  alt={`${employee.fullName} ID photo`}
                  width={150}
                  height={150}
                  unoptimized
                />
              ) : (
                <div
                  className="verification-photo verification-photo-fallback"
                  aria-hidden="true"
                >
                  {employee.fullName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")
                    .toUpperCase()}
                </div>
              )}
              <h1>{employee.fullName}</h1>
            </div>
          ) : (
            <h1 className="verification-result-title">{title}</h1>
          )}

          {company ? (
            <div className="verification-company">
              {companyLogoUrl && failedCompanyLogoUrl !== companyLogoUrl ? (
                <Image
                  src={companyLogoUrl}
                  alt=""
                  width={38}
                  height={38}
                  unoptimized
                  onError={() => setFailedCompanyLogoUrl(companyLogoUrl)}
                />
              ) : (
                <span>{company.name.slice(0, 2).toUpperCase()}</span>
              )}
              <strong>{company.name}</strong>
            </div>
          ) : null}

          <div className="verification-result">
            <span className="verification-icon">
              {kind === "VERIFIED" ? "✓" : "!"}
            </span>
            <span>
              <strong>{title}</strong>
              <small>
                {kind === "COMPANY_SUSPENDED"
                  ? "COMPANY STATUS"
                  : `${statusLabel} CARD STATUS`}
              </small>
            </span>
          </div>

          {employee ? (
            <dl className="verification-details">
              <dt>Employee ID</dt>
              <dd>{employee.employeeId}</dd>
              <dt>Department</dt>
              <dd>{employee.department}</dd>
              <dt>Designation</dt>
              <dd>{employee.designation}</dd>
              {card ? (
                <>
                  <dt>Issued</dt>
                  <dd>{new Date(card.issueDate).toLocaleDateString()}</dd>
                </>
              ) : null}
            </dl>
          ) : null}
        </div>
        <footer className="verification-footer">Powered by MyBadge</footer>
      </section>
    </main>
  );
}
