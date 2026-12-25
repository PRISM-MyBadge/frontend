"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, Input, PageHeader } from "@/components/ui/primitives";
import { Pagination } from "@/components/data-display/pagination";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { EmployeeTable } from "@/features/employees/components/employee-table";
import { useEmployees } from "@/features/employees/hooks/use-employees";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

function EmployeesContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [status, setStatus] = useState<"" | "ACTIVE" | "INACTIVE">(
    (params.get("status") as "" | "ACTIVE" | "INACTIVE") || "",
  );
  const debouncedSearch = useDebouncedValue(search);
  const page = Math.max(1, Number(params.get("page") ?? 1) || 1);
  const limit = Number(params.get("limit") ?? 10);
  const employees = useEmployees({
    page,
    limit,
    search: debouncedSearch || undefined,
    status: status || undefined,
  });

  function updateUrl(next: {
    page?: number;
    limit?: number;
    search?: string;
    status?: "" | "ACTIVE" | "INACTIVE";
  }) {
    const nextParams = new URLSearchParams(params.toString());
    if (next.page !== undefined) nextParams.set("page", String(next.page));
    else if (next.search !== undefined || next.status !== undefined)
      nextParams.set("page", "1");
    if (next.limit !== undefined) nextParams.set("limit", String(next.limit));
    if (next.search !== undefined) {
      if (next.search) nextParams.set("search", next.search);
      else nextParams.delete("search");
    }
    if (next.status !== undefined) {
      if (next.status) nextParams.set("status", next.status);
      else nextParams.delete("status");
    }
    router.replace(`/company/employees?${nextParams.toString()}`);
  }

  useEffect(() => {
    if (debouncedSearch !== params.get("search"))
      updateUrl({ search: debouncedSearch });
  }, [debouncedSearch]);

  return (
    <AppShell realm="company" title="Employees">
      <PageHeader
        eyebrow="People"
        title="Employees"
        description="Create and maintain employee records."
        action={
          <Link className="btn btn-primary" href="/company/employees/new">
            Add employee
          </Link>
        }
      />
      <section className="card">
        <div className="toolbar">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, ID or department"
          />
          {search ? (
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => {
                setSearch("");
                updateUrl({ search: "" });
              }}
            >
              Clear
            </button>
          ) : null}
          <select
            className="field"
            value={status}
            onChange={(event) => {
              const value = event.target.value as "" | "ACTIVE" | "INACTIVE";
              setStatus(value);
              updateUrl({ status: value });
            }}
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        {employees.isLoading ? (
          <Skeleton rows={6} />
        ) : employees.isError ? (
          <ErrorState
            message={
              (employees.error as { message?: string })?.message ??
              "Employee records could not be loaded."
            }
            onRetry={() => void employees.refetch()}
          />
        ) : employees.data?.data.length ? (
          <>
            <EmployeeTable employees={employees.data.data} />
            <Pagination
              page={page}
              pageSize={limit}
              total={employees.data.meta.total}
              totalPages={employees.data.meta.totalPages}
              loading={employees.isFetching}
              onPageChange={(next) => updateUrl({ page: next })}
              onPageSizeChange={(size) => updateUrl({ limit: size, page: 1 })}
            />
          </>
        ) : (
          <EmptyState
            title="No employees found"
            description={
              search || status
                ? "Try changing your search or status filter."
                : "Add an employee to start building your identity directory."
            }
            action={
              !search && !status ? (
                <Link className="btn btn-primary" href="/company/employees/new">
                  Add employee
                </Link>
              ) : undefined
            }
          />
        )}
      </section>
    </AppShell>
  );
}

export default function EmployeesPage() {
  return (
    <Suspense
      fallback={
        <main className="loading-screen">
          <div className="spinner" />
        </main>
      }
    >
      <EmployeesContent />
    </Suspense>
  );
}
