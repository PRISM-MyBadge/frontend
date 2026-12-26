"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Button, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { apiFetch } from "@/lib/api/client";
import type {
  IdCardDetail,
  IdCardHistoryEntry,
  QrCodeResponse,
} from "@/types/api";
import { useAppRefresh } from "@/hooks/use-app-refresh";
import { toast } from "react-toastify";

export default function IdCardDetailPage() {
  const params = useParams<{ id: string }>();
  const [card, setCard] = useState<IdCardDetail | null>(null);
  const [history, setHistory] = useState<IdCardHistoryEntry[]>([]);
  const [qr, setQr] = useState<QrCodeResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState<
    "revoke" | "reissue" | "reactivate" | null
  >(null);
  const load = useCallback(async () => {
    try {
      const [detail, rows, code] = await Promise.all([
        apiFetch<IdCardDetail>(`/id-cards/${params.id}`),
        apiFetch<IdCardHistoryEntry[]>(`/id-cards/${params.id}/history`),
        apiFetch<QrCodeResponse>(`/id-cards/${params.id}/qr-code`).catch(
          () => null,
        ),
      ]);
      setCard(detail);
      setHistory(rows);
      if (code) setQr(code);
    } catch (err) {
      setError(
        (err as { message?: string })?.message ??
          "ID card could not be loaded.",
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
  async function action() {
    if (!confirm) return;
    setError("");
    setPending(true);
    try {
      let updated: IdCardDetail;
      if (confirm === "revoke")
        updated = await apiFetch<IdCardDetail>(
          `/id-cards/${params.id}/revoke`,
          { method: "PATCH", body: JSON.stringify({}) },
        );
      else
        updated = await apiFetch<IdCardDetail>(
          `/id-cards/${params.id}/${confirm}`,
          { method: "PATCH" },
        );
      setCard((current) => (current ? { ...current, ...updated } : updated));
      setConfirm(null);
      toast.success(
        confirm === "reissue"
          ? "Replacement card created."
          : confirm === "revoke"
            ? "Card revoked."
            : "Card reactivated.",
      );
      await load();
    } catch (err) {
      toast.error(
        (err as { message?: string })?.message ??
          "The operation could not be completed.",
      );
      setConfirm(null);
    } finally {
      setPending(false);
    }
  }
  function download() {
    if (!qr) return;
    const anchor = document.createElement("a");
    anchor.href = qr.qrCode;
    anchor.download = `prism-card-${params.id}.png`;
    anchor.click();
  }
  return (
    <AppShell realm="company" title="ID cards">
      <PageHeader
        eyebrow="Identity card"
        title={card?.employee.fullName ?? "ID card"}
        description={
          card ? `Employee ${card.employee.employeeId}` : "Loading card"
        }
        action={
          card ? (
            <Link
              className="btn btn-secondary"
              href={`/company/employees/${card.employee.id}`}
            >
              Open employee
            </Link>
          ) : undefined
        }
      />
      {error && card ? <div className="alert alert-error">{error}</div> : null}
      {loading && !card ? <section className="card"><Skeleton rows={5} /></section> : null}
      {!loading && error && !card ? <ErrorState message={error} onRetry={() => void load()} /> : null}
      {card ? (
        <div style={{ display: "grid", gap: 16 }}>
          <section className="card">
            <div className="card-header">
              <h2>Card details</h2>
              <StatusBadge status={card.status} />
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div>
                  <span className="table-secondary">Card status</span>
                  <strong>{card.status}</strong>
                </div>
                <div>
                  <span className="table-secondary">Issue date</span>
                  <strong>
                    {new Date(card.issueDate).toLocaleDateString()}
                  </strong>
                </div>
                <div>
                  <span className="table-secondary">Employee</span>
                  <strong>{card.employee.fullName}</strong>
                </div>
                <div>
                  <span className="table-secondary">Department</span>
                  <strong>{card.employee.department}</strong>
                </div>
              </div>
              {card.revokedReason ? (
                <p
                  style={{
                    marginBottom: 0,
                    marginTop: 18,
                    color: "var(--red)",
                    fontSize: 13,
                  }}
                >
                  Revocation reason: {card.revokedReason}
                </p>
              ) : null}
            </div>
          </section>
          {qr ? (
            <section className="card">
              <div className="card-header">
                <h2>Verification QR</h2>
                <Button variant="secondary" type="button" onClick={download}>
                  Download QR
                </Button>
              </div>
              <div
                className="card-body"
                style={{
                  display: "grid",
                  gridTemplateColumns: "180px 1fr",
                  gap: 20,
                  alignItems: "center",
                }}
              >
                <img
                  src={qr.qrCode}
                  alt="Employee verification QR code"
                  style={{
                    width: 180,
                    height: 180,
                    border: "1px solid var(--line)",
                    borderRadius: 6,
                  }}
                />
                <div>
                  <span className="table-secondary">Verification URL</span>
                  <a
                    href={qr.verificationUrl}
                    className="table-primary"
                    style={{
                      color: "var(--green)",
                      overflowWrap: "anywhere",
                      marginTop: 6,
                    }}
                  >
                    {qr.verificationUrl}
                  </a>
                </div>
              </div>
            </section>
          ) : null}
          <section className="card">
            <div className="card-header">
              <h2>Lifecycle actions</h2>
            </div>
            <div
              className="card-body"
              style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
            >
              {card.status === "ACTIVE" && card.employee.status === "ACTIVE" ? (
                <>
                  <Button
                    variant="danger"
                    type="button"
                    onClick={() => setConfirm("revoke")}
                  >
                    Revoke
                  </Button>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => setConfirm("reissue")}
                  >
                    Reissue
                  </Button>
                </>
              ) : null}
              {card.status === "REVOKED" &&
              card.employee.status === "ACTIVE" ? (
                <Button
                  variant="primary"
                  type="button"
                  onClick={() => setConfirm("reactivate")}
                >
                  Reactivate
                </Button>
              ) : null}
            </div>
          </section>
          <section className="card">
            <div className="card-header">
              <h2>Lifecycle history</h2>
            </div>
            {history.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Reason</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((entry) => (
                      <tr key={entry.id}>
                        <td>
                          <StatusBadge status={entry.action} />
                        </td>
                        <td>{entry.reason || "—"}</td>
                        <td>{new Date(entry.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <h3>No history available</h3>
              </div>
            )}
          </section>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirm !== null}
        title={
          confirm === "revoke"
            ? "Revoke this ID card?"
            : confirm === "reissue"
              ? "Reissue this ID card?"
              : "Reactivate this ID card?"
        }
        description={
          confirm === "reissue"
            ? "The existing card will be revoked and replaced with a new card."
            : confirm === "reactivate"
              ? "This card may revoke another active card for the employee."
              : "The card will no longer return a valid identity result."
        }
        confirmLabel={
          pending
            ? "Working…"
            :
          confirm === "revoke"
            ? "Revoke"
            : confirm === "reissue"
              ? "Reissue"
              : "Reactivate"
        }
        danger={confirm === "revoke"}
        pending={pending}
        onCancel={() => setConfirm(null)}
        onConfirm={action}
      />
    </AppShell>
  );
}
