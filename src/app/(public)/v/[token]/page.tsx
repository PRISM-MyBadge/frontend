"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { verifyIdCard } from "@/lib/api/public";
import type { VerificationResponse } from "@/types/api";

export default function VerificationPage() {
  const params = useParams<{ token: string }>();
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    verifyIdCard(params.token).then(setResult).catch((err: Error) => setError(err.message));
  }, [params.token]);

  if (!result && !error) return <main className="verification-page"><div className="verification-card"><div className="spinner" /><p>Checking identity card...</p></div></main>;
  const kind = result?.result ?? "INVALID_ID";
  const title = kind === "VERIFIED" ? "Identity verified" : kind === "EMPLOYEE_INACTIVE" ? "Employee inactive" : kind === "INVALID_ID_CARD" ? "Card no longer valid" : "Invalid verification link";
  const description = kind === "VERIFIED" ? "This employee identity card is active and the employee is currently active." : kind === "EMPLOYEE_INACTIVE" ? "The card exists, but the employee record is currently inactive." : kind === "INVALID_ID_CARD" ? "This card has been revoked or is no longer valid." : "This verification link is invalid or could not be matched.";
  const tone = kind === "VERIFIED" ? "verified" : kind === "EMPLOYEE_INACTIVE" ? "warning" : "invalid";
  const employee = result && "employee" in result ? result.employee : null;
  const company = result && "company" in result ? result.company : null;
  const card = result && "card" in result ? result.card : null;

  return (
    <main className={`verification-page verification-${tone}`}>
      <section className="verification-card">
        <header className="verification-brand"><span className="brand-mark">P</span><strong>PRISM</strong><small>Identity verification</small></header>
        {error ? <div className="verification-state"><div className="verification-icon">!</div><h1>Verification unavailable</h1><p>{error}</p></div> : (
          <div className="verification-state">
            <div className="verification-icon">{kind === "VERIFIED" ? "✓" : "!"}</div>
            <p className="eyebrow">{kind === "VERIFIED" ? "Verified" : "Status"}</p>
            <h1>{title}</h1>
            <p className="verification-description">{description}</p>
            {company ? <div className="verification-company">{company.logoUrl ? <img src={company.logoUrl} alt="" /> : <span>{company.name.slice(0, 2).toUpperCase()}</span>}<strong>{company.name}</strong></div> : null}
            {employee ? <dl className="verification-details">
              {employee.photoUrl ? <dt><img src={employee.photoUrl} alt={employee.fullName} /></dt> : null}
              <dt>Name</dt><dd>{employee.fullName}</dd><dt>Employee ID</dt><dd>{employee.employeeId}</dd><dt>Department</dt><dd>{employee.department}</dd><dt>Designation</dt><dd>{employee.designation}</dd>
              {card ? <><dt>Issue date</dt><dd>{new Date(card.issueDate).toLocaleDateString()}</dd></> : null}
            </dl> : null}
          </div>
        )}
        <footer className="verification-footer">Powered by MyBadge</footer>
      </section>
    </main>
  );
}
