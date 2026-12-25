"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Button, Field, Input, PageHeader } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api/client";

export default function NewEmployeePage() {
  const router = useRouter();
  const [form, setForm] = useState({ employeeId:"", fullName:"", department:"", designation:"", joiningDate:"" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof form, value: string) { setForm((current) => ({ ...current, [key]: value })); }
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError("");
    try {
      const employee = await apiFetch<{ id:string }>("/employees", { method:"POST", body:JSON.stringify(form) });
      router.push(`/company/employees/${employee.id}`);
    } catch (err) { setError((err as {message?:string})?.message ?? "Employee could not be created."); }
    finally { setLoading(false); }
  }

  return (
    <AppShell realm="company" title="Employees">
      <PageHeader eyebrow="People" title="Add employee" description="Create a permanent employee identity record." />
      {error ? <div className="alert alert-error">{error}</div> : null}
      <section className="card"><form className="card-body" onSubmit={submit}>
        <div className="form-grid">
          <Field label="Employee ID"><Input value={form.employeeId} onChange={(e) => update("employeeId", e.target.value)} required /></Field>
          <Field label="Full name"><Input value={form.fullName} onChange={(e) => update("fullName", e.target.value)} required minLength={2} /></Field>
          <Field label="Department"><Input value={form.department} onChange={(e) => update("department", e.target.value)} required /></Field>
          <Field label="Designation"><Input value={form.designation} onChange={(e) => update("designation", e.target.value)} required /></Field>
          <Field label="Joining date"><Input type="date" value={form.joiningDate} onChange={(e) => update("joiningDate", e.target.value)} required /></Field>
        </div>
        <div className="form-actions"><Button variant="secondary" type="button" onClick={() => router.push("/company/employees")}>Cancel</Button><Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create employee"}</Button></div>
      </form></section>
    </AppShell>
  );
}
