"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui/primitives";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { usePlatformCompanies } from "@/features/platform/hooks/use-platform-companies";

export default function PlatformDashboardPage() {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const companiesQuery = usePlatformCompanies();
  const companies = companiesQuery.data ?? [];
  const filtered = companies.filter(
    (company) => !filter || company.status === filter,
  );
  return (
    <AppShell realm="platform" title="Platform">
      <PageHeader
        eyebrow="Platform administration"
        title="Companies"
        description="Review registrations and manage organization status."
      />
      <section className="metric-grid">
        <div className="metric">
          <span>Total companies</span>
          <strong>{companies.length}</strong>
        </div>
        <div className="metric">
          <span>Pending review</span>
          <strong>
            {companies.filter((c) => c.status === "PENDING").length}
          </strong>
        </div>
        <div className="metric">
          <span>Active</span>
          <strong>
            {companies.filter((c) => c.status === "ACTIVE").length}
          </strong>
        </div>
        <div className="metric">
          <span>Suspended</span>
          <strong>
            {companies.filter((c) => c.status === "SUSPENDED").length}
          </strong>
        </div>
      </section>
      <section className="card">
        <div className="toolbar">
          <select
            className="field"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="REJECTED">Rejected</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
        {companiesQuery.isLoading ? (
          <Skeleton rows={6} />
        ) : companiesQuery.isError ? (
          <ErrorState
            message={
              (companiesQuery.error as { message?: string })?.message ??
              "Company records could not be loaded."
            }
            onRetry={() => void companiesQuery.refetch()}
          />
        ) : filtered.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>Status</th>
                  <th>Employees</th>
                  <th>Cards</th>
                  <th>Registered</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((company) => (
                  <tr
                    key={company.id}
                    className="clickable-row"
                    tabIndex={0}
                    role="link"
                    aria-label={`Review ${company.name}`}
                    onClick={() =>
                      router.push(`/platform/companies/${company.id}`)
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        event.target === event.currentTarget
                      )
                        router.push(`/platform/companies/${company.id}`);
                    }}
                  >
                    <td data-label="Organization">
                      <span className="table-primary">{company.name}</span>
                      <span className="table-secondary">{company.slug}</span>
                    </td>
                    <td data-label="Status">
                      <StatusBadge status={company.status} />
                    </td>
                    <td data-label="Employees">{company._count.employees}</td>
                    <td data-label="Cards">{company._count.idCards}</td>
                    <td data-label="Registered">
                      {new Date(company.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <Link
                        className="btn btn-secondary"
                        href={`/platform/companies/${company.id}`}
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No companies found"
            description="No organizations match the selected status."
          />
        )}
      </section>
    </AppShell>
  );
}
