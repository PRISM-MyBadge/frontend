"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import {
  Button,
  PageHeader,
  StatusBadge,
  Textarea,
} from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { apiFetch } from "@/lib/api/client";
import type { PlatformCompanyDetail } from "@/types/api";
import { useAppRefresh } from "@/hooks/use-app-refresh";

export default function PlatformCompanyDetailPage() {
  const params = useParams<{ companyId: string }>();
  const [company, setCompany] = useState<PlatformCompanyDetail | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [action, setAction] = useState<"approve" | "reject" | "suspend" | null>(
    null,
  );
  const [note, setNote] = useState("");
  const load = useCallback(async () => {
    try {
      setCompany(
        await apiFetch<PlatformCompanyDetail>(
          `/platform/companies/${params.companyId}`,
          {},
          "platform",
        ),
      );
    } catch (err) {
      setError(
        (err as { message?: string })?.message ??
          "Company could not be loaded.",
      );
    }
  }, [params.companyId]);
  useAppRefresh(load);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  async function perform() {
    if (!action) return;
    setError("");
    setSuccess("");
    try {
      if (action === "approve" || action === "reject")
        await apiFetch(
          `/platform/companies/${params.companyId}/review`,
          {
            method: "PATCH",
            body: JSON.stringify({
              status: action === "approve" ? "ACTIVE" : "REJECTED",
              note: note || undefined,
            }),
          },
          "platform",
        );
      else
        await apiFetch(
          `/platform/companies/${params.companyId}/suspend`,
          {
            method: "PATCH",
            body: JSON.stringify({ note: note || undefined }),
          },
          "platform",
        );
      setAction(null);
      setNote("");
      setSuccess(
        action === "approve"
          ? "Company approved successfully."
          : action === "reject"
            ? "Company rejected successfully."
            : "Company suspended successfully.",
      );
      await load();
    } catch (err) {
      setError(
        (err as { message?: string })?.message ??
          "The operation could not be completed.",
      );
      setAction(null);
    }
  }
  return (
    <AppShell realm="platform" title="Companies">
      <PageHeader
        eyebrow="Organization"
        title={company?.name ?? "Company"}
        description={company ? company.slug : "Loading company"}
        action={company ? <StatusBadge status={company.status} /> : undefined}
      />
      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? <div className="alert alert-success">{success}</div> : null}
      {company ? (
        <div style={{ display: "grid", gap: 16 }}>
          <section className="card">
            <div className="card-header">
              <h2>Organization details</h2>
              <StatusBadge status={company.screeningStatus} />
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div>
                  <span className="table-secondary">Email</span>
                  <strong>{company.email || "—"}</strong>
                </div>
                <div>
                  <span className="table-secondary">Phone</span>
                  <strong>{company.phone || "—"}</strong>
                </div>
                <div>
                  <span className="table-secondary">Website</span>
                  {company.website ? (
                    <a className="table-primary" href={company.website}>
                      {company.website}
                    </a>
                  ) : (
                    <strong>—</strong>
                  )}
                </div>
                <div>
                  <span className="table-secondary">Registered</span>
                  <strong>
                    {new Date(company.createdAt).toLocaleDateString()}
                  </strong>
                </div>
              </div>
            </div>
          </section>
          <section className="metric-grid">
            <div className="metric">
              <span>Employees</span>
              <strong>{company._count.employees}</strong>
            </div>
            <div className="metric">
              <span>ID cards</span>
              <strong>{company._count.idCards}</strong>
            </div>
            <div className="metric">
              <span>Verification logs</span>
              <strong>{company._count.verificationLogs}</strong>
            </div>
          </section>
          <section className="card">
            <div className="card-header">
              <h2>Administrative actions</h2>
            </div>
            <div
              className="card-body"
              style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
            >
              {company.status === "PENDING" ? (
                <>
                  <Button type="button" onClick={() => setAction("approve")}>
                    Approve
                  </Button>
                  <Button
                    variant="danger"
                    type="button"
                    onClick={() => setAction("reject")}
                  >
                    Reject
                  </Button>
                </>
              ) : null}
              {company.status === "ACTIVE" ? (
                <Button
                  variant="danger"
                  type="button"
                  onClick={() => setAction("suspend")}
                >
                  Suspend company
                </Button>
              ) : null}
              {company.status === "SUSPENDED" ? (
                <span className="status status-danger">Suspended</span>
              ) : null}
            </div>
          </section>
          {company.users.length ? (
            <section className="card">
              <div className="card-header">
                <h2>Company users</h2>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {company.users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>
                          <StatusBadge status={user.role} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
          {company.slugScreenings.length ? (
            <section className="card">
              <div className="card-header">
                <h2>Slug screening</h2>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Requested slug</th>
                      <th>Match</th>
                      <th>Severity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {company.slugScreenings.map((screen) => (
                      <tr key={screen.id}>
                        <td>{screen.requestedSlug}</td>
                        <td>{screen.matchedText}</td>
                        <td>
                          <StatusBadge status={screen.severity} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
      <ConfirmDialog
        open={action !== null}
        title={
          action === "approve"
            ? "Approve company?"
            : action === "reject"
              ? "Reject company?"
              : "Suspend company?"
        }
        description="This administrative action changes the organization status and may affect company access."
        confirmLabel={
          action === "approve"
            ? "Approve"
            : action === "reject"
              ? "Reject"
              : "Suspend"
        }
        danger={action === "reject" || action === "suspend"}
        onCancel={() => setAction(null)}
        onConfirm={perform}
      />
      {action ? (
        <div
          style={{
            position: "fixed",
            zIndex: 51,
            bottom: 28,
            left: "50%",
            transform: "translateX(-50%)",
            width: "min(400px,calc(100% - 40px))",
          }}
        >
          <label
            className="field-group"
            style={{
              background: "#fff",
              padding: 12,
              border: "1px solid var(--line)",
              borderRadius: 8,
            }}
          >
            <span className="field-label">Administrative note (optional)</span>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
            />
          </label>
        </div>
      ) : null}
    </AppShell>
  );
}
