"use client";

import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { AppShell } from "@/components/layout/app-shell";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Button, Field, Input, PageHeader } from "@/components/ui/primitives";
import {
  useCompanyProfile,
  useUpdateCompanyLogo,
  useUpdateCompanyProfile,
} from "@/features/accounts/hooks/use-company-profile";
import { getApiAssetUrl } from "@/lib/api/assets";
import {
  companyProfileUpdateSchema,
  type CompanyProfileUpdateInput,
} from "@/features/accounts/schemas/account.schema";
import { getCompanyMe } from "@/features/auth/api/auth.api";
import { useQuery } from "@tanstack/react-query";
import { ImagePlus, Save } from "lucide-react";

const supportedTypes = ["image/jpeg", "image/png", "image/webp"];

export default function CompanySettingsPage() {
  const profile = useCompanyProfile();
  const me = useQuery({ queryKey: ["company-me"], queryFn: getCompanyMe });
  const updateProfile = useUpdateCompanyProfile();
  const updateLogo = useUpdateCompanyLogo();
  const fileRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [failedLogoUrl, setFailedLogoUrl] = useState("");
  const [activeTab, setActiveTab] = useState<"profile" | "branding">("profile");
  const form = useForm<CompanyProfileUpdateInput>({
    resolver: zodResolver(companyProfileUpdateSchema),
    defaultValues: { name: "", email: "", phone: "", website: "" },
  });
  const { reset } = form;
  const isOwner = me.data?.role === "OWNER";

  useEffect(() => {
    if (!profile.data) return;
    reset({
      name: profile.data.name,
      email: profile.data.email ?? "",
      phone: profile.data.phone ?? "",
      website: profile.data.website ?? "",
    });
  }, [profile.data, reset]);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const logoUrl = getApiAssetUrl(profile.data?.logoUrl);
  const displayedLogoUrl = previewUrl || logoUrl;

  function chooseFile(file?: File) {
    setFileError("");
    if (!file) return;
    if (!supportedTypes.includes(file.type)) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(null);
      setPreviewUrl("");
      setFileError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(null);
      setPreviewUrl("");
      setFileError("The image must be 5 MB or smaller.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function saveLogo() {
    if (!selectedFile) return;
    try {
      await updateLogo.mutateAsync(selectedFile);
      setSelectedFile(null);
      setPreviewUrl("");
      if (fileRef.current) fileRef.current.value = "";
      toast.success("Company logo updated.");
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <AppShell realm="company" title={me.data?.name ?? "Company"}>
      <PageHeader
        eyebrow="Organization"
        title="Company settings"
        description="Manage your organization’s profile and visual identity."
      />
      <div className="profile-tabs" role="tablist" aria-label="Company settings sections">
        <button
          id="company-settings-profile-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === "profile"}
          aria-controls="company-settings-profile-panel"
          className={activeTab === "profile" ? "profile-tab active" : "profile-tab"}
          onClick={() => setActiveTab("profile")}
        >
          Profile
        </button>
        <button
          id="company-settings-branding-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === "branding"}
          aria-controls="company-settings-branding-panel"
          className={activeTab === "branding" ? "profile-tab active" : "profile-tab"}
          onClick={() => setActiveTab("branding")}
        >
          Branding
        </button>
      </div>
      {profile.isLoading ? (
        <Skeleton rows={5} />
      ) : profile.isError ? (
        <ErrorState
          message={(profile.error as Error).message}
          onRetry={() => void profile.refetch()}
        />
      ) : profile.data ? (
        <div className="settings-grid">
          {activeTab === "profile" ? (
          <section
            className="card"
            id="company-settings-profile-panel"
            role="tabpanel"
            aria-labelledby="company-settings-profile-tab"
          >
            <div className="card-header">
              <div>
                <h2>Company profile</h2>
                <p className="card-subtitle">
                  Contact and organization details
                </p>
              </div>
            </div>
            <form
              className="card-body"
              onSubmit={form.handleSubmit(async (values) => {
                try {
                  await updateProfile.mutateAsync(values);
                  toast.success("Company profile saved.");
                } catch (error) {
                  toast.error((error as Error).message);
                }
              })}
            >
              <div className="form-grid">
                <Field
                  label="Company name"
                  error={form.formState.errors.name?.message}
                >
                  <Input {...form.register("name")} readOnly={!isOwner} />
                </Field>
                <Field
                  label="Contact email"
                  error={form.formState.errors.email?.message}
                >
                  <Input
                    type="email"
                    {...form.register("email")}
                    readOnly={!isOwner}
                  />
                </Field>
                <Field
                  label="Phone number"
                  error={form.formState.errors.phone?.message}
                >
                  <Input
                    type="tel"
                    {...form.register("phone")}
                    readOnly={!isOwner}
                  />
                </Field>
                <Field
                  label="Website"
                  error={form.formState.errors.website?.message}
                >
                  <Input
                    type="url"
                    placeholder="https://"
                    {...form.register("website")}
                    readOnly={!isOwner}
                  />
                </Field>
              </div>
              {isOwner ? (
                <div className="form-actions">
                  <Button
                    type="submit"
                    disabled={
                      updateProfile.isPending || !form.formState.isDirty
                    }
                  >
                    <Save size={15} />
                    {updateProfile.isPending ? "Saving…" : "Save profile"}
                  </Button>
                </div>
              ) : (
                <p className="field-hint settings-readonly">
                  Only a company owner can edit company details or branding.
                </p>
              )}
            </form>
          </section>
          ) : (
          <section
            className="card"
            id="company-settings-branding-panel"
            role="tabpanel"
            aria-labelledby="company-settings-branding-tab"
          >
            <div className="card-header">
              <div>
                <h2>Company logo</h2>
                <p className="card-subtitle">JPG, PNG, or WebP · Up to 5 MB</p>
              </div>
            </div>
            <div className="card-body">
              <div className="logo-preview" aria-label="Company logo preview">
                {displayedLogoUrl && failedLogoUrl !== displayedLogoUrl ? (
                  <Image
                    src={displayedLogoUrl}
                    alt="Company logo"
                    width={160}
                    height={120}
                    unoptimized
                    onError={() => setFailedLogoUrl(displayedLogoUrl)}
                  />
                ) : (
                  <span>{profile.data.name.slice(0, 1).toUpperCase()}</span>
                )}
              </div>
              {isOwner ? (
                <>
                  <input
                    ref={fileRef}
                    className="visually-hidden"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Choose company logo"
                    onChange={(event) => chooseFile(event.target.files?.[0])}
                  />
                  <div className="logo-actions">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => fileRef.current?.click()}
                    >
                      <ImagePlus size={15} /> Choose image
                    </Button>
                    <Button
                      type="button"
                      onClick={() => void saveLogo()}
                      disabled={!selectedFile || updateLogo.isPending}
                    >
                      {updateLogo.isPending ? "Uploading…" : "Upload logo"}
                    </Button>
                  </div>
                  {fileError ? (
                    <p className="field-error" role="alert">
                      {fileError}
                    </p>
                  ) : null}
                  <p className="field-hint">
                    The selected image is previewed before upload. Avoid
                    including sensitive information.
                  </p>
                </>
              ) : (
                <p className="field-hint settings-readonly">
                  Logo changes are restricted to the company owner.
                </p>
              )}
            </div>
          </section>
          )}
        </div>
      ) : null}
    </AppShell>
  );
}
