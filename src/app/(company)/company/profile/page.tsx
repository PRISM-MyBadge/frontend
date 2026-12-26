"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/primitives";
import { PasswordChangeForm } from "@/features/accounts/components/password-change-form";
import { getCompanyMe } from "@/features/auth/api/auth.api";

export default function CompanyProfilePage() {
  const me = useQuery({ queryKey: ["company-me"], queryFn: getCompanyMe });

  return (
    <AppShell realm="company" title={me.data?.name ?? "Company"}>
      <PageHeader eyebrow="Your account" title="My profile" description="Review your workspace identity and manage your sign-in security." />
      <div className="settings-grid">
        <section className="card">
          <div className="card-header"><div><h2>Account information</h2><p className="card-subtitle">Your access is managed by your company owner.</p></div></div>
          {me.isLoading ? <Skeleton rows={3} /> : me.isError ? <ErrorState message={(me.error as Error).message} onRetry={() => void me.refetch()} /> : me.data ? <dl className="profile-details">
            <div><dt>Name</dt><dd>{me.data.name}</dd></div>
            <div><dt>Email</dt><dd>{me.data.email}</dd></div>
            <div><dt>Role</dt><dd>{me.data.role}</dd></div>
            <div><dt>Member since</dt><dd>{new Date(me.data.createdAt).toLocaleDateString()}</dd></div>
          </dl> : null}
        </section>
        <section className="card">
          <div className="card-header"><div><h2>Change password</h2><p className="card-subtitle">Choose a new password for this account.</p></div></div>
          <PasswordChangeForm realm="company" />
        </section>
      </div>
    </AppShell>
  );
}
