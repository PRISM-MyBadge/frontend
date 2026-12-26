"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui/primitives";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { usePlatformCompanies } from "@/features/platform/hooks/use-platform-companies";

export default function PlatformDashboardPage() {
  const companiesQuery = usePlatformCompanies();
  const companies = companiesQuery.data ?? [];
  const pending = companies.filter((company) => company.status === "PENDING");
  return (
    <AppShell realm="platform" title="Platform">
      <PageHeader
        eyebrow="Platform administration"
        title="Overview"
        description="A summary of organizations using PRISM."
        action={
          <Link className="btn btn-primary" href="/platform/companies">
            Manage companies
          </Link>
        }
      />
      <section className="metric-grid-4">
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
        <div className="card-header">
          <div>
            <h2>Pending registrations</h2>
            <p className="card-subtitle">Organizations awaiting review</p>
          </div>
          <Link className="btn btn-secondary" href="/platform/companies">
            View all companies
          </Link>
        </div>
        {companiesQuery.isLoading ? (
          <Skeleton rows={4} />
        ) : companiesQuery.isError ? (
          <ErrorState
            message={
              (companiesQuery.error as { message?: string })?.message ??
              "Company records could not be loaded."
            }
            onRetry={() => void companiesQuery.refetch()}
          />
        ) : pending.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>Status</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {pending.slice(0, 5).map((company) => (
                  <tr key={company.id}>
                    <td data-label="Organization">
                      <Link
                        className="table-primary"
                        href={`/platform/companies/${company.id}`}
                      >
                        {company.name}
                      </Link>
                      <span className="table-secondary">{company.slug}</span>
                    </td>
                    <td data-label="Status">
                      <StatusBadge status={company.status} />
                    </td>
                    <td data-label="Registered">
                      {new Date(company.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No pending registrations"
            description="There are no organizations waiting for review."
          />
        )}
      </section>
    </AppShell>
  );
}
