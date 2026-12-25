"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState, Input, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api/client";
import type { Employee, Paginated } from "@/types/api";

export default function EmployeesPage() {
  const [rows, setRows] = useState<Paginated<Employee> | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  async function load(nextPage = page) {
    setError("");
    const params = new URLSearchParams({ page: String(nextPage), limit: "10" });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    try { setRows(await apiFetch<Paginated<Employee>>(`/employees?${params}`)); }
    catch (err) { setError((err as { message?: string })?.message ?? "Employees could not be loaded."); }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(1); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AppShell realm="company" title="Employees">
      <PageHeader eyebrow="People" title="Employees" description="Create and maintain employee records." action={<Link className="btn btn-primary" href="/company/employees/new">Add employee</Link>} />
      {error ? <div className="alert alert-error">{error}</div> : null}
      <section className="card">
        <div className="toolbar">
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, ID or department" onKeyDown={(e) => e.key === "Enter" && load(1)} />
          <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select>
          <button className="btn btn-secondary" type="button" onClick={() => load(1)}>Search</button>
        </div>
        {rows?.data.length ? (
          <>
            <div className="table-wrap"><table className="data-table"><thead><tr><th>Employee</th><th>Department</th><th>Joined</th><th>Status</th><th></th></tr></thead><tbody>{rows.data.map((employee) => (
              <tr key={employee.id}><td><Link className="table-primary" href={`/company/employees/${employee.id}`}>{employee.fullName}</Link><span className="table-secondary">{employee.employeeId}</span></td><td>{employee.department}<span className="table-secondary">{employee.designation}</span></td><td>{new Date(employee.joiningDate).toLocaleDateString()}</td><td><StatusBadge status={employee.status} /></td><td><Link className="btn btn-secondary" href={`/company/employees/${employee.id}`}>Open</Link></td></tr>
            ))}</tbody></table></div>
            <div className="pagination"><span>{rows.meta.total} employees</span><div className="pagination-actions"><button className="btn btn-secondary" disabled={page <= 1} onClick={() => { setPage(page - 1); load(page - 1); }}>Previous</button><button className="btn btn-secondary" disabled={page >= rows.meta.totalPages} onClick={() => { setPage(page + 1); load(page + 1); }}>Next</button></div></div>
          </>
        ) : <EmptyState title="No employees found" description={search || status ? "Try changing your search or status filter." : "Add an employee to start building your identity directory."} action={!search && !status ? <Link className="btn btn-primary" href="/company/employees/new">Add employee</Link> : undefined} />}
      </section>
    </AppShell>
  );
}
