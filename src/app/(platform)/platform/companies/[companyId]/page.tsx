"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AppShell } from "@/components/layout/app-shell";
import {
  Button,
  Field,
  Input,
  PageHeader,
  StatusBadge,
  Textarea,
} from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { apiFetch } from "@/lib/api/client";
import type { PlatformCompanyDetail } from "@/types/api";
import { useAppRefresh } from "@/hooks/use-app-refresh";
import {
  companyProfileUpdateSchema,
  type CompanyProfileUpdateInput,
} from "@/features/accounts/schemas/account.schema";
import { Check, Pencil, X } from "lucide-react";
import { toast } from "react-toastify";

export default function PlatformCompanyDetailPage() {
  const params = useParams<{ companyId: string }>();
  const [company, setCompany] = useState<PlatformCompanyDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState(false);
  const [action, setAction] = useState<
    "approve" | "reject" | "suspend" | "restore" | null
  >(null);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");
  const form = useForm<CompanyProfileUpdateInput>({
    resolver: zodResolver(companyProfileUpdateSchema),
    defaultValues: { name: "", email: "", phone: "", website: "" },
  });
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
    } finally {
      setLoading(false);
    }
  }, [params.companyId]);
  useEffect(() => {
    if (!company) return;
    form.reset({
      name: company.name,
      email: company.email ?? "",
      phone: company.phone ?? "",
      website: company.website ?? "",
    });
  }, [company, form]);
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
    setPendingAction(true);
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
      else if (action === "suspend")
        await apiFetch(
          `/platform/companies/${params.companyId}/suspend`,
          {
            method: "PATCH",
            body: JSON.stringify({ note: note || undefined }),
          },
          "platform",
        );
      else
        await apiFetch(
          `/platform/companies/${params.companyId}/restore`,
          {
            method: "PATCH",
            body: JSON.stringify({ note: note || undefined }),
          },
          "platform",
        );
      setAction(null);
      setNote("");
      toast.success(
        action === "approve"
          ? "Company approved successfully."
          : action === "reject"
            ? "Company rejected successfully."
            : action === "suspend"
              ? "Company suspended successfully."
              : "Company restored successfully.",
      );
      await load();
    } catch (err) {
      toast.error(
        (err as { message?: string })?.message ??
          "The operation could not be completed.",
      );
      setAction(null);
    } finally {
      setPendingAction(false);
    }
  }

  async function saveCompanyDetails(values: CompanyProfileUpdateInput) {
    setError("");
    try {
      await apiFetch(
        `/platform/companies/${params.companyId}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: values.name,
            email: values.email || null,
            phone: values.phone || null,
            website: values.website || null,
          }),
        },
        "platform",
      );
      setEditing(false);
      toast.success("Company details updated.");
      await load();
    } catch (err) {
      toast.error(
        (err as { message?: string })?.message ??
          "Company details could not be updated.",
      );
    }
  }

  function cancelCompanyEdit() {
    if (company) {
      form.reset({
        name: company.name,
        email: company.email ?? "",
        phone: company.phone ?? "",
        website: company.website ?? "",
      });
    }
    setEditing(false);
  }

  return (
    <AppShell realm="platform" title="Companies">
      <PageHeader
        eyebrow="Organization"
        title={company?.name ?? "Company"}
        description={company ? company.slug : "Loading company"}
        action={company ? <StatusBadge status={company.status} /> : undefined}
      />
      {error && company ? <div className="alert alert-error">{error}</div> : null}
      {loading && !company ? (
        <section className="card">
          <Skeleton rows={6} />
        </section>
      ) : null}
      {!loading && error && !company ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : null}
      {company ? (
        <div style={{ display: "grid", gap: 16 }}>
          <section className="card">
            <div className="card-header">
              <div>
                <h2>Organization details</h2>
                <p className="card-subtitle">Company contact details</p>
              </div>
              <div className="table-actions">
                <StatusBadge status={company.screeningStatus} />
                {!editing ? (
                  <Button variant="secondary" onClick={() => setEditing(true)}>
                    <Pencil size={14} /> Edit details
                  </Button>
                ) : null}
              </div>
            </div>
            {editing ? (
              <form
                className="card-body"
                onSubmit={form.handleSubmit(saveCompanyDetails)}
              >
                <div className="form-grid">
                  <Field
                    label="Company name"
                    error={form.formState.errors.name?.message}
                  >
                    <Input {...form.register("name")} />
                  </Field>
                  <Field
                    label="Contact email"
                    error={form.formState.errors.email?.message}
                  >
                    <Input type="email" {...form.register("email")} />
                  </Field>
                  <Field
                    label="Phone number"
                    error={form.formState.errors.phone?.message}
                  >
                    <Input type="tel" {...form.register("phone")} />
                  </Field>
                  <Field
                    label="Website"
                    error={form.formState.errors.website?.message}
                  >
                    <Input
                      type="url"
                      placeholder="https://"
                      {...form.register("website")}
                    />
                  </Field>
                  <Field label="Workspace slug">
                    <Input value={company.slug} disabled readOnly />
                  </Field>
                  <Field label="Registered">
                    <Input
                      value={new Date(company.createdAt).toLocaleDateString()}
                      disabled
                      readOnly
                    />
                  </Field>
                </div>
                <div className="form-actions">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={cancelCompanyEdit}
                  >
                    <X size={15} /> Cancel
                  </Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    <Check size={15} />{" "}
                    {form.formState.isSubmitting ? "Saving…" : "Save changes"}
                  </Button>
                </div>
              </form>
            ) : (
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
                      <a
                        className="table-primary"
                        href={company.website}
                        aria-label={`Visit ${company.name} website`}
                      >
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
            )}
          </section>
          <section className="metric-grid-3">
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
                <Button type="button" onClick={() => setAction("restore")}>
                  Restore company
                </Button>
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
              : action === "suspend"
                ? "Suspend company?"
                : "Restore company?"
        }
        description="This administrative action changes the organization status and may affect company access."
        confirmLabel={
          pendingAction
            ? "Saving…"
            : action === "approve"
              ? "Approve"
              : action === "reject"
                ? "Reject"
                : action === "suspend"
                  ? "Suspend"
                  : "Restore"
        }
        danger={action === "reject" || action === "suspend"}
        pending={pendingAction}
        onCancel={() => setAction(null)}
        onConfirm={perform}
      >
        <label className="field-group">
          <span className="field-label">Administrative note (optional)</span>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
          />
        </label>
      </ConfirmDialog>
    </AppShell>
  );
}
