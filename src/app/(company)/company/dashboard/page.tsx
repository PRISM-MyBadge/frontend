"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, StatusBadge } from "@/components/ui/primitives";
import {
  ArrowUpRight,
  BadgeCheck,
  CreditCard,
  Users,
  UserRoundCheck,
} from "lucide-react";
import { Skeleton } from "@/components/ui/feedback";
import { apiFetch } from "@/lib/api/client";
import type {
  Employee,
  Paginated,
  CompanyMe,
  IdCardListItem,
} from "@/types/api";
import { useAppRefresh } from "@/hooks/use-app-refresh";
import { Avatar } from "@/components/ui/avatar";
import { getApiAssetUrl } from "@/lib/api/assets";

export default function CompanyDashboardPage() {
  const router = useRouter();
  const [me, setMe] = useState<CompanyMe | null>(null);
  const [employees, setEmployees] = useState<Paginated<Employee> | null>(null);
  const [activeEmployeesCount, setActiveEmployeesCount] = useState<
    number | null
  >(null);
  const [activeCardsCount, setActiveCardsCount] = useState<number | null>(null);
  const [revokedCardsCount, setRevokedCardsCount] = useState<number | null>(
    null,
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [user, employeeData, activeEmployees, activeCards, revokedCards] =
        await Promise.all([
          apiFetch<CompanyMe>("/auth/company/me"),
          apiFetch<Paginated<Employee>>("/employees?page=1&limit=6"),
          apiFetch<Paginated<Employee>>(
            "/employees?page=1&limit=1&status=ACTIVE",
          ),
          apiFetch<Paginated<IdCardListItem>>(
            "/id-cards?page=1&limit=1&status=ACTIVE",
          ),
          apiFetch<Paginated<IdCardListItem>>(
            "/id-cards?page=1&limit=1&status=REVOKED",
          ),
        ]);
      setMe(user);
      setEmployees(employeeData);
      setActiveEmployeesCount(activeEmployees.meta.total);
      setActiveCardsCount(activeCards.meta.total);
      setRevokedCardsCount(revokedCards.meta.total);
    } catch (err) {
      setError(
        (err as { message?: string })?.message ??
          "Dashboard data could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void loadDashboard(), 0);
    return () => window.clearTimeout(timer);
  }, []);
  useAppRefresh(loadDashboard);

  const employeeRows = employees?.data ?? [];
  return (
    <AppShell realm="company" title={me?.name ?? "Company"}>
      <div className="dashboard-welcome">
        <div className="welcome-copy">
          <div className="welcome-kicker">
            <span className="welcome-pulse" /> YOUR IDENTITY WORKSPACE
          </div>
          <h1>
            Good to see you{me?.name ? `, ${me.name.split(" ")[0]}` : ""}.
          </h1>
          <p>
            Keep your people and credentials organized from one secure place.
          </p>
          <div className="welcome-actions">
            <Link className="btn btn-primary" href="/company/employees/new">
              <Users size={16} /> Add an employee
            </Link>
            <Link className="welcome-link" href="/company/id-cards">
              Manage ID cards <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="welcome-company">
          <Avatar
            className="company-monogram"
            name={me?.company.name ?? "Company"}
            src={getApiAssetUrl(me?.company.logoUrl)}
            size={48}
          />
          <div>
            <small>ORGANIZATION</small>
            <strong>{me?.company.name ?? "Company workspace"}</strong>
            <span>
              <BadgeCheck size={14} /> {me?.company.status ?? "Workspace"}
            </span>
          </div>
        </div>
        <div className="welcome-pattern" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      {error ? (
        <div className="alert alert-error dashboard-error">
          <span>{error}</span>
          <Link href="/company/login">
            Sign in again <ArrowUpRight size={14} />
          </Link>
        </div>
      ) : null}
      <section className="metric-grid-4" aria-label="Summary">
        <div className="metric">
          <span className="metric-icon">
            <Users size={18} />
          </span>
          <span className="metric-label">Total employees</span>
          <strong>{employees?.meta.total ?? "—"}</strong>
          <small>Across your organization</small>
        </div>
        <div className="metric">
          <span className="metric-icon metric-icon-blue">
            <UserRoundCheck size={18} />
          </span>
          <span className="metric-label">Active employees</span>
          <strong>{activeEmployeesCount ?? "—"}</strong>
          <small>Eligible for an active card</small>
        </div>
        <div className="metric">
          <span className="metric-icon metric-icon-purple">
            <CreditCard size={18} />
          </span>
          <span className="metric-label">Active ID cards</span>
          <strong>{activeCardsCount ?? "—"}</strong>
          <small>Currently valid credentials</small>
        </div>
        <div className="metric">
          <span className="metric-icon metric-icon-amber">
            <BadgeCheck size={18} />
          </span>
          <span className="metric-label">Revoked cards</span>
          <strong>{revokedCardsCount ?? "—"}</strong>
          <small>Invalidated credentials</small>
        </div>
      </section>
      <section className="card dashboard-table-card">
        <div className="card-header">
          <div>
            <p className="section-overline">PEOPLE DIRECTORY</p>
            <h2>Recently added</h2>
          </div>
          <Link className="btn btn-secondary" href="/company/employees">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>
        {loading ? (
          <Skeleton rows={4} />
        ) : error ? (
          <div className="dashboard-data-error">
            Employee summary is unavailable until your session is restored.
          </div>
        ) : employeeRows.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employeeRows.slice(0, 6).map((employee) => (
                  <tr
                    key={employee.id}
                    className="clickable-row"
                    tabIndex={0}
                    role="link"
                    aria-label={`Open employee ${employee.fullName}`}
                    onClick={() =>
                      router.push(`/company/employees/${employee.id}`)
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        event.target === event.currentTarget
                      )
                        router.push(`/company/employees/${employee.id}`);
                    }}
                  >
                    <td data-label="Employee">
                      <Link
                        className="table-primary"
                        href={`/company/employees/${employee.id}`}
                      >
                        {employee.fullName}
                      </Link>
                      <span className="table-secondary">
                        {employee.employeeId}
                      </span>
                    </td>
                    <td data-label="Department">
                      {employee.department}
                      <span className="table-secondary">
                        {employee.designation}
                      </span>
                    </td>
                    <td data-label="Status">
                      <StatusBadge status={employee.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No employees yet"
            description="Add the first employee to begin issuing identity cards."
            action={
              <Link className="btn btn-primary" href="/company/employees/new">
                Add employee
              </Link>
            }
          />
        )}
      </section>
    </AppShell>
  );
}
