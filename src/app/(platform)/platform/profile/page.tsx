"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { AppShell } from "@/components/layout/app-shell";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Button, Field, Input, PageHeader } from "@/components/ui/primitives";
import { PasswordChangeForm } from "@/features/accounts/components/password-change-form";
import { platformProfileUpdateSchema, type PlatformProfileUpdateInput } from "@/features/accounts/schemas/account.schema";
import { usePlatformProfile, useUpdatePlatformProfile } from "@/features/accounts/hooks/use-platform-profile";
import { Save } from "lucide-react";

export default function PlatformProfilePage() {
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

  return (
    <AppShell realm="platform" title={profile.data?.name ?? "Platform"}>
      <PageHeader eyebrow="Platform account" title="Platform profile" description="Manage your administrator profile and account security." />
      <div className="settings-grid">
        <section className="card">
          <div className="card-header"><div><h2>Profile details</h2><p className="card-subtitle">Platform access is restricted to platform administrators.</p></div></div>
          {profile.isLoading ? <Skeleton rows={3} /> : profile.isError ? <ErrorState message={(profile.error as Error).message} onRetry={() => void profile.refetch()} /> : profile.data ? <form className="card-body" onSubmit={form.handleSubmit(async (values) => {
            try {
              await update.mutateAsync(values);
              toast.success("Profile saved.");
            } catch (error) {
              toast.error((error as Error).message);
            }
          })}>
            <div className="form-grid">
              <Field label="Full name" error={form.formState.errors.name?.message}><Input autoComplete="name" {...form.register("name")} /></Field>
              <Field label="Email address" hint="Email address changes are not available here."><Input value={profile.data.email} readOnly /></Field>
              <Field label="Platform role"><Input value={profile.data.role} readOnly /></Field>
              <Field label="Administrator since"><Input value={new Date(profile.data.createdAt).toLocaleDateString()} readOnly /></Field>
            </div>
            <div className="form-actions"><Button type="submit" disabled={update.isPending || !form.formState.isDirty}><Save size={15} />{update.isPending ? "Saving…" : "Save profile"}</Button></div>
          </form> : null}
        </section>
        <section className="card">
          <div className="card-header"><div><h2>Change password</h2><p className="card-subtitle">Keep your platform account secure.</p></div></div>
          <PasswordChangeForm realm="platform" />
        </section>
      </div>
    </AppShell>
  );
}
