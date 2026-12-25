"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api/client";
import type { Employee, Paginated, CompanyMe, IdCardListItem } from "@/types/api";

export default function CompanyDashboardPage() {
  const [me, setMe] = useState<CompanyMe | null>(null);
  const [employees, setEmployees] = useState<Paginated<Employee> | null>(null);
  const [activeEmployeesCount, setActiveEmployeesCount] = useState<number | null>(null);
  const [activeCardsCount, setActiveCardsCount] = useState<number | null>(null);
  const [revokedCardsCount, setRevokedCardsCount] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<CompanyMe>("/auth/company/me"),
      apiFetch<Paginated<Employee>>("/employees?page=1&limit=6"),
      apiFetch<Paginated<Employee>>("/employees?page=1&limit=1&status=ACTIVE"),
      apiFetch<Paginated<IdCardListItem>>("/id-cards?page=1&limit=1&status=ACTIVE"),
      apiFetch<Paginated<IdCardListItem>>("/id-cards?page=1&limit=1&status=REVOKED"),
    ]).then(([user, employeeData, activeEmployees, activeCards, revokedCards]) => {
      setMe(user); setEmployees(employeeData);
      setActiveEmployeesCount(activeEmployees.meta.total);
      setActiveCardsCount(activeCards.meta.total);
      setRevokedCardsCount(revokedCards.meta.total);
    }).catch((err: { message?: string }) => setError(err?.message ?? "Dashboard data could not be loaded."));
  }, []);

  const employeeRows = employees?.data ?? [];
  return (
    <AppShell realm="company" title={me?.name ?? "Company"}>
      <PageHeader eyebrow="Company overview" title={me?.company.name ?? "Dashboard"} description="Employee identity and card activity" action={<Link className="btn btn-primary" href="/company/employees/new">Add employee</Link>} />
      {error ? <div className="alert alert-error">{error}</div> : null}
      <section className="metric-grid" aria-label="Summary">
        <div className="metric"><span>Total employees</span><strong>{employees?.meta.total ?? "—"}</strong></div>
        <div className="metric"><span>Active employees</span><strong>{activeEmployeesCount ?? "—"}</strong></div>
        <div className="metric"><span>Active ID cards</span><strong>{activeCardsCount ?? "—"}</strong></div>
        <div className="metric"><span>Revoked ID cards</span><strong>{revokedCardsCount ?? "—"}</strong></div>
      </section>
      <section className="card">
        <div className="card-header"><h2>Recent employees</h2><Link className="btn btn-secondary" href="/company/employees">View directory</Link></div>
        {employeeRows.length ? (
          <div className="table-wrap"><table className="data-table"><thead><tr><th>Employee</th><th>Department</th><th>Status</th></tr></thead><tbody>{employeeRows.slice(0, 6).map((employee) => (
            <tr key={employee.id}><td><Link className="table-primary" href={`/company/employees/${employee.id}`}>{employee.fullName}</Link><span className="table-secondary">{employee.employeeId}</span></td><td>{employee.department}<span className="table-secondary">{employee.designation}</span></td><td><StatusBadge status={employee.status} /></td></tr>
          ))}</tbody></table></div>
        ) : <EmptyState title="No employees yet" description="Add the first employee to begin issuing identity cards." action={<Link className="btn btn-primary" href="/company/employees/new">Add employee</Link>} />}
      </section>
    </AppShell>
  );
}
