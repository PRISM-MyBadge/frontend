"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { AppShell } from "@/components/layout/app-shell";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Button, Field, Input, PageHeader } from "@/components/ui/primitives";
import { PasswordChangeForm } from "@/features/accounts/components/password-change-form";
import { useUpdateOwnCompanyProfile } from "@/features/accounts/hooks/use-company-profile";
import {
  platformProfileUpdateSchema,
  type PlatformProfileUpdateInput,
} from "@/features/accounts/schemas/account.schema";
import { getCompanyMe } from "@/features/auth/api/auth.api";
import { Check, Pencil, X } from "lucide-react";

export default function CompanyProfilePage() {
  const [activeTab, setActiveTab] = useState<"account" | "security">("account");
  const me = useQuery({ queryKey: ["company-me"], queryFn: getCompanyMe });
  const updateProfile = useUpdateOwnCompanyProfile();
  const [editing, setEditing] = useState(false);
  const form = useForm<PlatformProfileUpdateInput>({
    resolver: zodResolver(platformProfileUpdateSchema),
    defaultValues: { name: "" },
  });
  const { reset } = form;

  function startEditing() {
    if (me.data) reset({ name: me.data.name });
    setEditing(true);
  }

  function cancelEditing() {
    if (me.data) reset({ name: me.data.name });
    setEditing(false);
  }

  return (
    <AppShell realm="company" title={me.data?.name ?? "Company"}>
      <PageHeader eyebrow="Your account" title="My profile" description="Review your workspace identity and manage your sign-in security." />
      <div className="profile-tabs" role="tablist" aria-label="Profile sections">
        <button
          id="profile-account-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === "account"}
          aria-controls="profile-account-panel"
          className={activeTab === "account" ? "profile-tab active" : "profile-tab"}
          onClick={() => setActiveTab("account")}
        >
          Account
        </button>
        <button
          id="profile-security-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === "security"}
          aria-controls="profile-security-panel"
          className={activeTab === "security" ? "profile-tab active" : "profile-tab"}
          onClick={() => setActiveTab("security")}
        >
          Security
        </button>
      </div>
      {activeTab === "account" ? (
        <section
          className="card profile-tab-panel"
          id="profile-account-panel"
          role="tabpanel"
          aria-labelledby="profile-account-tab"
        >
          <div className="card-header">
            <div>
              <h2>Account information</h2>
              <p className="card-subtitle">Manage your personal workspace identity.</p>
            </div>
            {me.data && !editing ? (
              <Button variant="secondary" onClick={startEditing}>
                <Pencil size={15} /> Edit profile
              </Button>
            ) : null}
          </div>
          {me.isLoading ? (
            <Skeleton rows={3} />
          ) : me.isError ? (
            <ErrorState message={(me.error as Error).message} onRetry={() => void me.refetch()} />
          ) : me.data && editing ? (
            <form
              className="card-body"
              onSubmit={form.handleSubmit(async ({ name }) => {
                try {
                  await updateProfile.mutateAsync(name);
                  setEditing(false);
                  toast.success("Profile saved.");
                } catch (error) {
                  toast.error((error as Error).message);
                }
              })}
            >
              <div className="form-grid">
                <Field label="Name" error={form.formState.errors.name?.message}>
                  <Input autoComplete="name" {...form.register("name")} />
                </Field>
                <Field label="Email address">
                  <Input value={me.data.email} disabled readOnly />
                </Field>
                <Field label="Role">
                  <Input value={me.data.role} disabled readOnly />
                </Field>
                <Field label="Company">
                  <Input value={me.data.company.name} disabled readOnly />
                </Field>
              </div>
              <div className="form-actions">
                <Button type="button" variant="secondary" onClick={cancelEditing}>
                  <X size={15} /> Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateProfile.isPending || !form.formState.isDirty}
                >
                  <Check size={15} />
                  {updateProfile.isPending ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>
          ) : me.data ? (
            <dl className="profile-details">
              <div><dt>Name</dt><dd>{me.data.name}</dd></div>
              <div><dt>Email</dt><dd>{me.data.email}</dd></div>
              <div><dt>Role</dt><dd>{me.data.role}</dd></div>
              <div><dt>Company</dt><dd>{me.data.company.name}</dd></div>
              <div><dt>Member since</dt><dd>{new Date(me.data.createdAt).toLocaleDateString()}</dd></div>
            </dl>
          ) : null}
        </section>
      ) : (
        <section
          className="card profile-tab-panel"
          id="profile-security-panel"
          role="tabpanel"
          aria-labelledby="profile-security-tab"
        >
          <div className="card-header">
            <div>
              <h2>Security</h2>
              <p className="card-subtitle">Update the password used to sign in to PRISM.</p>
            </div>
          </div>
          <div className="card-body">
            <PasswordChangeForm realm="company" />
          </div>
        </section>
      )}
    </AppShell>
  );
}
