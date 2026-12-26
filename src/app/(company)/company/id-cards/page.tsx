"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { AppShell } from "@/components/layout/app-shell";
import {
  EmptyState,
  Input,
  PageHeader,
  StatusBadge,
} from "@/components/ui/primitives";
import { Pagination } from "@/components/data-display/pagination";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useIdCards } from "@/features/id-cards/hooks/use-id-cards";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getEmployees } from "@/features/employees/api/employee.api";
import type { Employee } from "@/features/employees/schemas/employee.interface";
import { useCreateIdCard } from "@/features/id-cards/hooks/use-create-id-card";
import { useAppRefresh } from "@/hooks/use-app-refresh";

function IdCardsContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [status, setStatus] = useState<"" | "ACTIVE" | "REVOKED">(
    (params.get("status") as "" | "ACTIVE" | "REVOKED") || "",
  );
  const [employeeId, setEmployeeId] = useState(params.get("employeeId") ?? "");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [issueEmployeeId, setIssueEmployeeId] = useState("");
  const createCard = useCreateIdCard();
  const debouncedSearch = useDebouncedValue(search);
  const page = Math.max(1, Number(params.get("page") ?? 1) || 1);
  const limit = Number(params.get("limit") ?? 10);
  const cards = useIdCards({
    page,
    limit,
    search: debouncedSearch || undefined,
    status: status || undefined,
    employeeId: employeeId || undefined,
  });
  async function loadEmployees() {
    try {
      const result = await getEmployees({ page: 1, limit: 100 });
      setEmployees(result.data);
    } catch {
      setEmployees([]);
      toast.error("Employee list could not be loaded for card issuance.");
    } finally {
      setEmployeesLoading(false);
    }
  }
  useEffect(() => {
    const timer = window.setTimeout(() => void loadEmployees(), 0);
    return () => window.clearTimeout(timer);
  }, []);
  useAppRefresh(loadEmployees);
  useEffect(() => {
    if (debouncedSearch !== params.get("search"))
      updateUrl({ search: debouncedSearch });
  }, [debouncedSearch]);
  function updateUrl(next: {
    page?: number;
    limit?: number;
    search?: string;
    status?: "" | "ACTIVE" | "REVOKED";
    employeeId?: string;
  }) {
    const nextParams = new URLSearchParams(params.toString());
    if (next.page !== undefined) nextParams.set("page", String(next.page));
    else if (
      next.search !== undefined ||
      next.status !== undefined ||
      next.employeeId !== undefined
    )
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
    if (next.employeeId !== undefined) {
      if (next.employeeId) nextParams.set("employeeId", next.employeeId);
      else nextParams.delete("employeeId");
    }
    router.replace(`/company/id-cards?${nextParams.toString()}`);
  }
  return (
    <AppShell realm="company" title="ID cards">
      <PageHeader
        eyebrow="Identity"
        title="ID cards"
        description="Issue, review and manage employee identity cards."
        action={
          <a className="btn btn-primary" href="#issue">
            Issue card
          </a>
        }
      />
      <section className="card">
        <div className="toolbar">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search employee or department"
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
              const value = event.target.value as "" | "ACTIVE" | "REVOKED";
              setStatus(value);
              updateUrl({ status: value });
            }}
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="REVOKED">Revoked</option>
          </select>
          <select
            className="field"
            value={employeeId}
            onChange={(event) => {
              setEmployeeId(event.target.value);
              updateUrl({ employeeId: event.target.value });
            }}
          >
            <option value="">All employees</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.fullName}
              </option>
            ))}
          </select>
        </div>
        {cards.isLoading ? (
          <Skeleton rows={6} />
        ) : cards.isError ? (
          <ErrorState
            message={
              (cards.error as { message?: string })?.message ??
              "ID cards could not be loaded."
            }
            onRetry={() => void cards.refetch()}
          />
        ) : cards.data?.data.length ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Issued</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {cards.data.data.map((card) => (
                    <tr
                      key={card.id}
                      className="clickable-row"
                      tabIndex={0}
                      role="link"
                      aria-label={`Open ID card for ${card.employee.fullName}`}
                      onClick={() =>
                        router.push(`/company/id-cards/${card.id}`)
                      }
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" &&
                          event.target === event.currentTarget
                        )
                          router.push(`/company/id-cards/${card.id}`);
                      }}
                    >
                      <td data-label="Employee">
                        <span className="table-primary">
                          {card.employee.fullName}
                        </span>
                        <span className="table-secondary">
                          {card.employee.employeeId}
                        </span>
                      </td>
                      <td data-label="Issued">
                        {new Date(card.issueDate).toLocaleDateString()}
                      </td>
                      <td data-label="Status">
                        <StatusBadge status={card.status} />
                      </td>
                      <td>
                        <Link
                          className="btn btn-secondary"
                          href={`/company/id-cards/${card.id}`}
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              pageSize={limit}
              total={cards.data.meta.total}
              totalPages={cards.data.meta.totalPages}
              loading={cards.isFetching}
              onPageChange={(next) => updateUrl({ page: next })}
              onPageSizeChange={(size) => updateUrl({ limit: size, page: 1 })}
            />
          </>
        ) : (
          <EmptyState
            title="No ID cards found"
            description="Issue a card only for an active employee with no existing active card."
          />
        )}
      </section>
      <section id="issue" className="card" style={{ marginTop: 16 }}>
        <div className="card-header">
          <h2>Issue a new card</h2>
        </div>
        <div className="card-body">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 10,
              alignItems: "end",
            }}
          >
            <label className="field-group">
              <span className="field-label">Active employee</span>
              <select
                className="field"
                value={issueEmployeeId}
                disabled={employeesLoading}
                onChange={(event) => setIssueEmployeeId(event.target.value)}
              >
                <option value="">
                  {employeesLoading ? "Loading employees…" : "Select employee"}
                </option>
                {!employeesLoading ? employees
                  .filter((employee) => employee.status === "ACTIVE")
                  .map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.fullName} - {employee.employeeId}
                    </option>
                  )) : null}
              </select>
            </label>
            <button
              className="btn btn-primary"
              type="button"
              disabled={!issueEmployeeId || createCard.isPending}
              onClick={() =>
                createCard.mutate(issueEmployeeId, {
                  onSuccess: (card) =>
                    router.push(`/company/id-cards/${card.id}`),
                  onError: (error) =>
                    toast.error(
                      (error as { message?: string })?.message ??
                        "Card could not be issued.",
                    ),
                })
              }
            >
              {createCard.isPending ? "Issuing..." : "Issue card"}
            </button>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
export default function IdCardsPage() {
  return (
    <Suspense
      fallback={
        <main className="loading-screen">
          <div className="spinner" />
        </main>
      }
    >
      <IdCardsContent />
    </Suspense>
  );
}
