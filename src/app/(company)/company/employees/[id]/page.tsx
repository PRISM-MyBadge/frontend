"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Button, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { apiFetch } from "@/lib/api/client";
import type { EmployeeDetail, EmployeeIdCardSummary } from "@/types/api";
import { useAppRefresh } from "@/hooks/use-app-refresh";

export default function EmployeeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [cards, setCards] = useState<EmployeeIdCardSummary[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmStatus, setConfirmStatus] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);

  const load = useCallback(async () => {
    try {
      const [detail, cardRows] = await Promise.all([
        apiFetch<EmployeeDetail>(`/employees/${params.id}`),
        apiFetch<EmployeeIdCardSummary[]>(`/employees/${params.id}/id-cards`),
      ]);
      setEmployee(detail);
      setCards(cardRows);
    } catch (err) {
      setError(
        (err as { message?: string })?.message ??
          "Employee could not be loaded.",
      );
    }
  }, [params.id]);
  useAppRefresh(load);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function changeStatus() {
    setConfirmStatus(false);
    setError("");
    setSuccess("");
    try {
      await apiFetch<EmployeeDetail>(`/employees/${params.id}/change-status`, {
        method: "PATCH",
      });
      setSuccess("Employee status updated.");
      await load();
    } catch (err) {
      setError(
        (err as { message?: string })?.message ??
          "Status could not be updated.",
      );
    }
  }
  async function uploadPhoto() {
    if (!photo) return;
    setError("");
    setSuccess("");
    const form = new FormData();
    form.append("photo", photo);
    try {
      await apiFetch(`/employees/${params.id}/photo`, {
        method: "PATCH",
        body: form,
      });
      setPhoto(null);
      setSuccess("Photo updated.");
      await load();
    } catch (err) {
      setError(
        (err as { message?: string })?.message ??
          "Photo could not be uploaded.",
      );
    }
  }

  return (
    <AppShell realm="company" title="Employees">
      <PageHeader
        eyebrow="Employee record"
        title={employee?.fullName ?? "Employee"}
        description={
          employee
            ? `${employee.employeeId} · ${employee.department}`
            : "Loading employee"
        }
        action={
          <Link
            className="btn btn-secondary"
            href={`/company/employees/${params.id}/edit`}
          >
            Edit details
          </Link>
        }
      />
      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}
      {employee ? (
        <div style={{ display: "grid", gap: 16 }}>
          <section className="card">
            <div className="card-header">
              <h2>Employee information</h2>
              <StatusBadge status={employee.status} />
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div>
                  <span className="table-secondary">Full name</span>
                  <strong>{employee.fullName}</strong>
                </div>
                <div>
                  <span className="table-secondary">Employee ID</span>
                  <strong>{employee.employeeId}</strong>
                </div>
                <div>
                  <span className="table-secondary">Department</span>
                  <strong>{employee.department}</strong>
                </div>
                <div>
                  <span className="table-secondary">Designation</span>
                  <strong>{employee.designation}</strong>
                </div>
                <div>
                  <span className="table-secondary">Joining date</span>
                  <strong>
                    {new Date(employee.joiningDate).toLocaleDateString()}
                  </strong>
                </div>
              </div>
            </div>
          </section>
          <section className="card">
            <div className="card-header">
              <h2>Photo</h2>
            </div>
            <div
              className="card-body"
              style={{ display: "flex", alignItems: "center", gap: 16 }}
            >
              {employee.photoUrl ? (
                <img
                  src={
                    employee.photoUrl.startsWith("http")
                      ? employee.photoUrl
                      : `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"}${employee.photoUrl}`
                  }
                  alt=""
                  style={{
                    width: 80,
                    height: 80,
                    objectFit: "cover",
                    borderRadius: 8,
                  }}
                />
              ) : (
                <div className="empty-mark">
                  {employee.fullName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                />
                <div style={{ marginTop: 8 }}>
                  <Button
                    variant="secondary"
                    type="button"
                    disabled={!photo}
                    onClick={uploadPhoto}
                  >
                    Upload photo
                  </Button>
                </div>
              </div>
            </div>
          </section>
          <section className="card">
            <div className="card-header">
              <h2>Identity cards</h2>
              {employee.status === "ACTIVE" ? (
                <Link
                  className="btn btn-primary"
                  href={`/company/id-cards?employeeId=${employee.id}`}
                >
                  View cards
                </Link>
              ) : null}
            </div>
            {cards.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Card</th>
                      <th>Issued</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cards.map((card) => (
                      <tr
                        key={card.id}
                        className="clickable-row"
                        tabIndex={0}
                        role="link"
                        aria-label={`Open ID card ${card.id.slice(0, 8)}`}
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
                        <td>
                          <span className="table-primary">
                            {card.id.slice(0, 8).toUpperCase()}
                          </span>
                        </td>
                        <td>{new Date(card.issueDate).toLocaleDateString()}</td>
                        <td>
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
            ) : (
              <div className="empty-state">
                <h3>No cards issued</h3>
                <p>
                  {employee.status === "INACTIVE"
                    ? "Activate this employee before issuing an identity card."
                    : "This employee does not have an identity card yet."}
                </p>
                {employee.status === "ACTIVE" ? (
                  <Link className="btn btn-primary" href="/company/id-cards">
                    Issue from ID cards
                  </Link>
                ) : null}
              </div>
            )}
          </section>
          <section className="card">
            <div className="card-header">
              <h2>Employee status</h2>
            </div>
            <div
              className="card-body"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
              }}
            >
              <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>
                {employee.status === "ACTIVE"
                  ? "The employee is active and can be issued or retain a valid ID card."
                  : "The employee is inactive. Existing card verification will show an inactive result."}
              </p>
              <Button
                variant={employee.status === "ACTIVE" ? "danger" : "primary"}
                type="button"
                onClick={() => setConfirmStatus(true)}
              >
                {employee.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </Button>
            </div>
          </section>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirmStatus}
        title={`${employee?.status === "ACTIVE" ? "Deactivate" : "Activate"} employee?`}
        description="Employee and ID card statuses are independent. This action changes only the employee record."
        confirmLabel={employee?.status === "ACTIVE" ? "Deactivate" : "Activate"}
        danger={employee?.status === "ACTIVE"}
        onCancel={() => setConfirmStatus(false)}
        onConfirm={changeStatus}
      />
    </AppShell>
  );
}
