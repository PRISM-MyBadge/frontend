"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Button, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { apiFetch } from "@/lib/api/client";
import type { EmployeeDetail, EmployeeIdCardSummary } from "@/types/api";
import { useAppRefresh } from "@/hooks/use-app-refresh";
import { Avatar } from "@/components/ui/avatar";
import { getApiAssetUrl } from "@/lib/api/assets";
import { toast } from "react-toastify";

export default function EmployeeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [cards, setCards] = useState<EmployeeIdCardSummary[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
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
    } finally {
      setLoading(false);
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
    setError("");
    setPending(true);
    try {
      await apiFetch<EmployeeDetail>(`/employees/${params.id}/change-status`, {
        method: "PATCH",
      });
      setConfirmStatus(false);
      toast.success("Employee status updated.");
      await load();
    } catch (err) {
      toast.error(
        (err as { message?: string })?.message ??
          "Status could not be updated.",
      );
    } finally {
      setPending(false);
    }
  }
  async function uploadPhoto() {
    if (!photo) return;
    setError("");
    setUploading(true);
    const form = new FormData();
    form.append("photo", photo);
    try {
      await apiFetch(`/employees/${params.id}/photo`, {
        method: "PATCH",
        body: form,
      });
      setPhoto(null);
      toast.success("Employee photo updated.");
      await load();
    } catch (err) {
      toast.error(
        (err as { message?: string })?.message ??
          "Photo could not be uploaded.",
      );
    } finally {
      setUploading(false);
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
      {error && employee ? <div className="alert alert-error">{error}</div> : null}
      {loading && !employee ? (
        <section className="card"><Skeleton rows={5} /></section>
      ) : null}
      {!loading && error && !employee ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : null}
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
              <Avatar
                name={employee.fullName}
                src={getApiAssetUrl(employee.photoUrl)}
                size={80}
                onPhotoSelected={setPhoto}
                uploadLabel={`Choose photo for ${employee.fullName}`}
              />
              <div>
                <p className="field-hint">
                  {photo ? photo.name : "JPG, PNG, or WebP"}
                </p>
                <div style={{ marginTop: 8 }}>
                  <Button
                    variant="secondary"
                    type="button"
                    disabled={!photo || uploading}
                    onClick={uploadPhoto}
                  >
                    {uploading ? "Uploading…" : "Upload photo"}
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
                disabled={pending}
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
        confirmLabel={
          pending
            ? "Updating…"
            : employee?.status === "ACTIVE"
              ? "Deactivate"
              : "Activate"
        }
        danger={employee?.status === "ACTIVE"}
        pending={pending}
        onCancel={() => setConfirmStatus(false)}
        onConfirm={changeStatus}
      />
    </AppShell>
  );
}
