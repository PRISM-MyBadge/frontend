"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { usePlatformCompanies } from "@/features/platform/hooks/use-platform-companies";

export default function PlatformCompaniesPage() {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const companiesQuery = usePlatformCompanies();
  const companies = companiesQuery.data ?? [];
  const filtered = companies.filter(
    (company) => !filter || company.status === filter,
  );

  return (
    <AppShell realm="platform" title="Companies">
      <PageHeader
        eyebrow="Platform administration"
        title="Companies"
        description="Review registrations and manage organization status."
      />
      <section className="card">
        <div className="toolbar">
          <label className="field-group">
            <span className="field-label">Filter by status</span>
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
          </label>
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
                  <th><span className="sr-only">Actions</span></th>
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
                    onClick={() => router.push(`/platform/companies/${company.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && event.target === event.currentTarget) {
                        router.push(`/platform/companies/${company.id}`);
                      }
                    }}
                  >
                    <td data-label="Organization">
                      <span className="table-primary">{company.name}</span>
                      <span className="table-secondary">{company.slug}</span>
                    </td>
                    <td data-label="Status"><StatusBadge status={company.status} /></td>
                    <td data-label="Employees">{company._count.employees}</td>
                    <td data-label="Cards">{company._count.idCards}</td>
                    <td data-label="Registered">{new Date(company.createdAt).toLocaleDateString()}</td>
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
            title={filter ? "No companies with this status" : "No companies found"}
            description={filter ? "Choose another status to see more organizations." : "New organization registrations will appear here."}
          />
        )}
      </section>
    </AppShell>
  );
}
