"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/primitives";
import { PasswordChangeForm } from "@/features/accounts/components/password-change-form";
import { getCompanyMe } from "@/features/auth/api/auth.api";

export default function CompanyProfilePage() {
  const [activeTab, setActiveTab] = useState<"account" | "security">("account");
  const me = useQuery({ queryKey: ["company-me"], queryFn: getCompanyMe });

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
              <p className="card-subtitle">Your access is managed by your company owner.</p>
            </div>
          </div>
          {me.isLoading ? (
            <Skeleton rows={3} />
          ) : me.isError ? (
            <ErrorState message={(me.error as Error).message} onRetry={() => void me.refetch()} />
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
