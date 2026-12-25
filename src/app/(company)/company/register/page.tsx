"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button, Field, Input } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api/client";
import Image from "next/image";

export default function CompanyRegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    contact: "",
    website: "",
    slug: "",
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await apiFetch(
        "/companies/register",
        {
          method: "POST",
          body: JSON.stringify({
            ...form,
            website: form.website || undefined,
          }),
        },
        "company",
      );
      setSuccess(
        "Registration submitted. Your company is awaiting platform review.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration could not be completed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Image
          src="/logo-text.png"
          alt="Company login illustration"
          width={200}
          height={200}
        />
        <div>
          <h2>Bring every identity record into one place.</h2>
          <p>Register your organization for platform review.</p>
        </div>
      </section>
      <section className="auth-main">
        <div className="auth-card" style={{ width: "min(560px, 100%)" }}>
          <p className="eyebrow">Company registration</p>
          <h1>Register an organization</h1>
          {error ? <div className="alert alert-error">{error}</div> : null}
          {success ? (
            <div className="alert alert-success">{success}</div>
          ) : null}
          <form className="auth-form" onSubmit={submit}>
            <div className="form-grid">
              <Field label="Company name">
                <Input
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  required
                  minLength={2}
                />
              </Field>
              <Field label="Company email">
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  required
                />
              </Field>
              <Field label="Contact number">
                <Input
                  value={form.contact}
                  onChange={(e) => update("contact", e.target.value)}
                  required
                  minLength={7}
                />
              </Field>
              <Field label="Website" hint="Optional">
                <Input
                  type="url"
                  value={form.website}
                  onChange={(e) => update("website", e.target.value)}
                  placeholder="https://"
                />
              </Field>
              <Field
                label="Organization slug"
                hint="Lowercase letters, numbers and hyphens"
              >
                <Input
                  value={form.slug}
                  onChange={(e) => update("slug", e.target.value)}
                  required
                  pattern="[a-z0-9-]+"
                  minLength={3}
                />
              </Field>
              <Field label="Owner name">
                <Input
                  value={form.ownerName}
                  onChange={(e) => update("ownerName", e.target.value)}
                  required
                  minLength={2}
                />
              </Field>
              <Field label="Owner email">
                <Input
                  type="email"
                  value={form.ownerEmail}
                  onChange={(e) => update("ownerEmail", e.target.value)}
                  required
                />
              </Field>
              <Field label="Owner password">
                <Input
                  type="password"
                  value={form.ownerPassword}
                  onChange={(e) => update("ownerPassword", e.target.value)}
                  required
                  minLength={8}
                />
              </Field>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit registration"}
            </Button>
          </form>
          <div className="auth-footer">
            Already registered? <Link href="/company/login">Sign in</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
