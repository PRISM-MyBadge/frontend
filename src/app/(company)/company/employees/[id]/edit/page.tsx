"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Button, Field, Input, PageHeader } from "@/components/ui/primitives";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { apiFetch } from "@/lib/api/client";
import type { EmployeeDetail } from "@/types/api";
import { useAppRefresh } from "@/hooks/use-app-refresh";
import { toast } from "react-toastify";

export default function EditEmployeePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    department: "",
    designation: "",
    joiningDate: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try {
      const employee = await apiFetch<EmployeeDetail>(
        `/employees/${params.id}`,
      );
      setForm({
        fullName: employee.fullName,
        department: employee.department,
        designation: employee.designation,
        joiningDate: employee.joiningDate.slice(0, 10),
      });
    } catch (err) {
      setError(
        (err as { message?: string })?.message ??
          "Employee could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [params.id]);
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  useAppRefresh(load);
  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiFetch(`/employees/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      toast.success("Employee details saved.");
      router.push(`/company/employees/${params.id}`);
    } catch (err) {
      toast.error(
        (err as { message?: string })?.message ?? "Changes could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <AppShell realm="company" title="Employees">
      <PageHeader
        eyebrow="Employee record"
        title="Edit employee"
        description="Update the employee's organization information."
      />
      {loading ? <section className="card"><Skeleton rows={5} /></section> : null}
      {!loading && error ? <ErrorState message={error} onRetry={() => void load()} /> : null}
      {!loading && !error ? (
      <section className="card">
        <form className="card-body" onSubmit={submit}>
          <div className="form-grid">
            <Field label="Full name">
              <Input
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                required
                minLength={2}
              />
            </Field>
            <Field label="Department">
              <Input
                value={form.department}
                onChange={(e) => update("department", e.target.value)}
                required
              />
            </Field>
            <Field label="Designation">
              <Input
                value={form.designation}
                onChange={(e) => update("designation", e.target.value)}
                required
              />
            </Field>
            <Field label="Joining date">
              <Input
                type="date"
                value={form.joiningDate}
                onChange={(e) => update("joiningDate", e.target.value)}
                required
              />
            </Field>
          </div>
          <div className="form-actions">
            <Button
              variant="secondary"
              type="button"
              onClick={() => router.push(`/company/employees/${params.id}`)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </section>
      ) : null}
    </AppShell>
  );
}
