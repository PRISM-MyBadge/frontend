"use client";

import Image from "next/image";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Field, Input } from "@/components/ui/primitives";
import {
  companyRegistrationSchema,
  type CompanyRegistrationInput,
} from "@/features/companies/schemas/registration.schema";
import { apiFetch } from "@/lib/api/client";
import { toast } from "react-toastify";

const emptyRegistration: CompanyRegistrationInput = {
  name: "",
  email: "",
  contact: "",
  website: "",
  slug: "",
  ownerName: "",
  ownerEmail: "",
  ownerPassword: "",
};

export default function CompanyRegisterPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const form = useForm<CompanyRegistrationInput>({
    resolver: zodResolver(companyRegistrationSchema),
    defaultValues: emptyRegistration,
  });

  async function submit(values: CompanyRegistrationInput) {
    setLoading(true);
    setError("");
    try {
      await apiFetch(
        "/companies/register",
        {
          method: "POST",
          body: JSON.stringify({
            ...values,
            website: values.website || undefined,
          }),
        },
        "company",
      );
      form.reset(emptyRegistration);
      setSuccess(true);
      toast.success("Company registration submitted.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration could not be completed.",
      );
      toast.error(
        err instanceof Error
          ? err.message
          : "Registration could not be completed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page registration-page">
      <section className="auth-aside">
        <Link className="auth-brand" href="/" aria-label="PRISM home">
          <Image
            src="/logo-text.png"
            alt="PRISM"
            width={200}
            height={200}
            priority
          />
        </Link>
        <div>
          <h2>Bring trusted identity verification to your organization.</h2>
          <p>
            Tell us about your company. Our team will review your registration
            and attempt to email the account owner with an update.
          </p>
        </div>
      </section>
      <section className="auth-main registration-main">
        <div className="auth-card registration-card">
          <p className="eyebrow">Company registration</p>
          <h1>Register an organization</h1>
          {error ? (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          ) : null}
          {!success ? (
            <>
              <p className="registration-intro">
                Complete your company and owner details to request a workspace.
              </p>
              <form className="auth-form" onSubmit={form.handleSubmit(submit)}>
                <section
                  className="registration-form-section"
                  aria-labelledby="organization-details"
                >
                  <h2 id="organization-details">Organization details</h2>
                  <div className="form-grid">
                    <Field
                      label="Company name"
                      error={form.formState.errors.name?.message}
                    >
                      <Input
                        autoComplete="organization"
                        {...form.register("name")}
                      />
                    </Field>
                    <Field
                      label="Company email"
                      error={form.formState.errors.email?.message}
                    >
                      <Input
                        type="email"
                        autoComplete="email"
                        {...form.register("email")}
                      />
                    </Field>
                    <Field
                      label="Contact number"
                      error={form.formState.errors.contact?.message}
                    >
                      <Input
                        type="tel"
                        autoComplete="tel"
                        {...form.register("contact")}
                      />
                    </Field>
                    <Field
                      label="Website"
                      hint="Optional"
                      error={form.formState.errors.website?.message}
                    >
                      <Input
                        type="url"
                        placeholder="https://example.com"
                        {...form.register("website")}
                      />
                    </Field>
                    <Field
                      label="Workspace slug"
                      hint="Used in your organization workspace URL."
                      error={form.formState.errors.slug?.message}
                    >
                      <div className="slug-input">
                        <span>prism/</span>
                        <Input
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          {...form.register("slug")}
                        />
                      </div>
                    </Field>
                  </div>
                </section>
                <section
                  className="registration-form-section"
                  aria-labelledby="owner-details"
                >
                  <h2 id="owner-details">Account owner</h2>
                  <div className="form-grid">
                    <Field
                      label="Owner name"
                      error={form.formState.errors.ownerName?.message}
                    >
                      <Input
                        autoComplete="name"
                        {...form.register("ownerName")}
                      />
                    </Field>
                    <Field
                      label="Owner email"
                      error={form.formState.errors.ownerEmail?.message}
                    >
                      <Input
                        type="email"
                        autoComplete="username"
                        {...form.register("ownerEmail")}
                      />
                    </Field>
                    <Field
                      label="Owner password"
                      hint="Use at least 8 characters."
                      error={form.formState.errors.ownerPassword?.message}
                    >
                      <span className="password-control">
                        <Input
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          {...form.register("ownerPassword")}
                        />
                        <button
                          className="password-toggle"
                          type="button"
                          aria-label={
                            showPassword
                              ? "Hide owner password"
                              : "Show owner password"
                          }
                          onClick={() => setShowPassword((value) => !value)}
                        >
                          {showPassword ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                      </span>
                    </Field>
                  </div>
                </section>
                <p className="registration-privacy">
                  Your information is used to review and set up your company
                  account.
                </p>
                <Button
                  className="registration-submit"
                  type="submit"
                  disabled={loading}
                  loading={loading}
                >
                  {loading ? "Submitting registration…" : "Submit for review"}
                </Button>
              </form>
            </>
          ) : null}
          <div className="auth-footer">
            Already registered? <Link href="/company/login">Sign in</Link>
          </div>
        </div>
      </section>
      {success ? (
        <div className="dialog-backdrop" role="presentation">
          <section
            className="dialog registration-confirmation-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-confirmation-title"
            aria-describedby="registration-confirmation-description"
          >
            <span className="registration-success-mark" aria-hidden="true">✓</span>
            <p className="eyebrow">Company registration</p>
            <h2 id="registration-confirmation-title">Registration received</h2>
            <p id="registration-confirmation-description">
              Your company information has been submitted for review. We’ll
              attempt to email the account owner when there is an update;
              contact PRISM support if no message arrives.
            </p>
            <div className="registration-success-actions">
              <Link className="btn btn-primary" href="/">Back to PRISM home</Link>
              <Link className="btn btn-secondary" href="/company/login">Company sign in</Link>
            </div>
            <button
              className="registration-again"
              type="button"
              onClick={() => setSuccess(false)}
            >
              Register another organization
            </button>
          </section>
        </div>
      ) : null}
    </main>
  );
}
