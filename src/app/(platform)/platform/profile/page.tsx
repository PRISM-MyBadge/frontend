"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { AppShell } from "@/components/layout/app-shell";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Button, Field, Input, PageHeader } from "@/components/ui/primitives";
import { PasswordChangeForm } from "@/features/accounts/components/password-change-form";
import {
  platformProfileUpdateSchema,
  type PlatformProfileUpdateInput,
} from "@/features/accounts/schemas/account.schema";
import {
  usePlatformProfile,
  useUpdatePlatformProfile,
} from "@/features/accounts/hooks/use-platform-profile";
import { Check, Pencil, X } from "lucide-react";

export default function PlatformProfilePage() {
  const [activeTab, setActiveTab] = useState<"account" | "security">("account");
  const [editing, setEditing] = useState(false);
  const profile = usePlatformProfile();
  const update = useUpdatePlatformProfile();
  const form = useForm<PlatformProfileUpdateInput>({
    resolver: zodResolver(platformProfileUpdateSchema),
    defaultValues: { name: "" },
  });
  const { reset } = form;

  useEffect(() => {
    if (profile.data) reset({ name: profile.data.name });
  }, [profile.data, reset]);

  function cancelEdit() {
    if (profile.data) reset({ name: profile.data.name });
    setEditing(false);
  }

  return (
    <AppShell realm="platform" title={profile.data?.name ?? "Platform"}>
      <PageHeader
        eyebrow="Platform account"
        title="Platform profile"
        description="Manage your administrator profile and account security."
      />
      <div className="profile-tabs" role="tablist" aria-label="Profile sections">
        <button
          id="platform-profile-account-tab"
          className={activeTab === "account" ? "profile-tab active" : "profile-tab"}
          type="button"
          role="tab"
          aria-selected={activeTab === "account"}
          aria-controls="platform-profile-account-panel"
          onClick={() => setActiveTab("account")}
        >
          Account
        </button>
        <button
          id="platform-profile-security-tab"
          className={activeTab === "security" ? "profile-tab active" : "profile-tab"}
          type="button"
          role="tab"
          aria-selected={activeTab === "security"}
          aria-controls="platform-profile-security-panel"
          onClick={() => setActiveTab("security")}
        >
          Security
        </button>
      </div>
      {activeTab === "account" ? (
        <section
          className="card profile-tab-panel"
          id="platform-profile-account-panel"
          role="tabpanel"
          aria-labelledby="platform-profile-account-tab"
        >
          <div className="card-header">
            <div>
              <h2>Account information</h2>
              <p className="card-subtitle">Administrator account details</p>
            </div>
            {profile.data && !editing ? (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil size={15} /> Edit profile
              </Button>
            ) : null}
          </div>
          {profile.isLoading ? (
            <Skeleton rows={3} />
          ) : profile.isError ? (
            <ErrorState
              message={(profile.error as Error).message}
              onRetry={() => void profile.refetch()}
            />
          ) : profile.data ? (
            editing ? (
              <form
                className="card-body"
                onSubmit={form.handleSubmit(async (values) => {
                  try {
                    await update.mutateAsync(values);
                    setEditing(false);
                    toast.success("Profile saved.");
                  } catch (error) {
                    toast.error((error as Error).message);
                  }
                })}
              >
                <div className="form-grid">
                  <Field label="Full name" error={form.formState.errors.name?.message}>
                    <Input autoComplete="name" {...form.register("name")} />
                  </Field>
                  <Field label="Email address">
                    <Input value={profile.data.email} disabled readOnly />
                  </Field>
                  <Field label="Platform role">
                    <Input value={profile.data.role} disabled readOnly />
                  </Field>
                  <Field label="Administrator since">
                    <Input value={new Date(profile.data.createdAt).toLocaleDateString()} disabled readOnly />
                  </Field>
                </div>
                <div className="form-actions">
                  <Button type="button" variant="secondary" onClick={cancelEdit}>
                    <X size={15} /> Cancel
                  </Button>
                  <Button type="submit" disabled={update.isPending || !form.formState.isDirty}>
                    <Check size={15} /> {update.isPending ? "Saving…" : "Save changes"}
                  </Button>
                </div>
              </form>
            ) : (
              <dl className="profile-details">
                <div><dt>Name</dt><dd>{profile.data.name}</dd></div>
                <div><dt>Email</dt><dd>{profile.data.email}</dd></div>
                <div><dt>Platform role</dt><dd>{profile.data.role}</dd></div>
                <div><dt>Administrator since</dt><dd>{new Date(profile.data.createdAt).toLocaleDateString()}</dd></div>
              </dl>
            )
          ) : null}
        </section>
      ) : (
        <section
          className="card profile-tab-panel"
          id="platform-profile-security-panel"
          role="tabpanel"
          aria-labelledby="platform-profile-security-tab"
        >
          <div className="card-header">
            <div>
              <h2>Security</h2>
              <p className="card-subtitle">Keep your platform account secure.</p>
            </div>
          </div>
          <div className="card-body"><PasswordChangeForm realm="platform" /></div>
        </section>
      )}
    </AppShell>
  );
}
