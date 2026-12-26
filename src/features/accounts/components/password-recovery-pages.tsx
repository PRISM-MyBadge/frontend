"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Field, Input } from "@/components/ui/primitives";
import Image from "next/image";
import { requestPasswordReset, resetPassword } from "../api/account.api";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "../schemas/account.schema";
import type { AuthRealm } from "@/lib/auth/storage";
import { toast } from "react-toastify";

export function ForgotPasswordPageContent({ realm }: { realm: AuthRealm }) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const { reset } = form;
  const mutation = useMutation({
    mutationFn: (values: ForgotPasswordInput) => requestPasswordReset(realm, values.email),
    onSuccess: () => {
      reset({ email: "" });
      setSubmitted(true);
      toast.info(
        "If an account exists, PRISM will attempt to send reset instructions.",
      );
    },
    onError: (failure: Error) => {
      setError(failure.message);
      toast.error(failure.message);
    },
  });

  return (
    <main className="auth-page">
      <section className="auth-aside"><Link className="auth-brand" href="/" aria-label="PRISM home"><Image src="/logo-text.png" alt="PRISM" width={200} height={200} priority /></Link><div><p className="eyebrow auth-eyebrow">Account security</p><h2>Get back to your workspace securely.</h2><p>We’ll protect your account while you recover access.</p></div></section>
      <section className="auth-main"><div className="auth-card">
        <p className="eyebrow">{realm === "company" ? "Company workspace" : "Platform administration"}</p>
        <h1>Forgot password</h1>
        {submitted ? <div className="alert alert-success" role="status">
          <strong>If an account exists, PRISM will attempt to send reset instructions.</strong>
          <p>If you receive a reset email, follow its link to choose a new password. Check your spam folder, or contact your administrator if you need help.</p>
        </div> : <>
          <p>Enter the email address associated with your account.</p>
          {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
          <form className="auth-form" onSubmit={form.handleSubmit((values) => { setError(""); mutation.mutate(values); })}>
            <Field label="Email address" error={form.formState.errors.email?.message}><Input type="email" autoComplete="email" {...form.register("email")} /></Field>
            <Button type="submit" disabled={mutation.isPending} loading={mutation.isPending}>{mutation.isPending ? "Submitting…" : "Request password reset"}</Button>
          </form>
        </>}
        <div className="auth-footer"><Link href={realm === "company" ? "/company/login" : "/platform/login"}>Back to sign in</Link></div>
      </div></section>
    </main>
  );
}

export function ResetPasswordPageContent({ realm }: { realm: AuthRealm }) {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState({ password: false, confirmation: false });
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const { reset } = form;
  const mutation = useMutation({
    mutationFn: (values: ResetPasswordInput) => resetPassword(realm, token, values),
    onSuccess: () => {
      reset({ newPassword: "", confirmPassword: "" });
      setCompleted(true);
      toast.success("Password reset successfully. Sign in with your new password.");
    },
    onError: (failure: Error) => {
      setError(failure.message);
      toast.error(failure.message);
    },
  });

  return (
    <main className="auth-page">
      <section className="auth-aside"><Link className="auth-brand" href="/" aria-label="PRISM home"><Image src="/logo-text.png" alt="PRISM" width={200} height={200} priority /></Link><div><p className="eyebrow auth-eyebrow">Account security</p><h2>Choose a new password.</h2><p>Reset links are short-lived and can only be used once.</p></div></section>
      <section className="auth-main"><div className="auth-card">
        <p className="eyebrow">{realm === "company" ? "Company workspace" : "Platform administration"}</p>
        <h1>Reset password</h1>
        {completed ? <>
          <div className="alert alert-success" role="status"><strong>Password reset complete.</strong><p>Your new password is ready. Sign in again to continue to your workspace.</p></div>
          <div className="recovery-actions"><Link className="btn btn-primary" href={realm === "company" ? "/company/login" : "/platform/login"}>Go to sign in</Link><Link className="btn btn-secondary" href="/">Back to PRISM home</Link></div>
        </> : !token ? <>
          <div className="alert alert-error" role="alert">This reset link is missing or invalid. Request a new password reset.</div>
          <Link className="btn btn-secondary recovery-primary-link" href={realm === "company" ? "/company/forgot-password" : "/platform/forgot-password"}>Request a new link</Link>
        </> : <>
          <p>Enter and confirm your new password. Reset links expire and can only be used once.</p>
          {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
          <form className="auth-form" onSubmit={form.handleSubmit((values) => { setError(""); mutation.mutate(values); })}>
            <Field label="New password" hint="Use at least 8 characters." error={form.formState.errors.newPassword?.message}>
              <span className="password-control"><Input type={visible.password ? "text" : "password"} autoComplete="new-password" {...form.register("newPassword")} /><button type="button" className="password-toggle" aria-label={visible.password ? "Hide new password" : "Show new password"} onClick={() => setVisible((value) => ({ ...value, password: !value.password }))}>{visible.password ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
            </Field>
            <Field label="Confirm new password" error={form.formState.errors.confirmPassword?.message}>
              <span className="password-control"><Input type={visible.confirmation ? "text" : "password"} autoComplete="new-password" {...form.register("confirmPassword")} /><button type="button" className="password-toggle" aria-label={visible.confirmation ? "Hide confirmation password" : "Show confirmation password"} onClick={() => setVisible((value) => ({ ...value, confirmation: !value.confirmation }))}>{visible.confirmation ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
            </Field>
            <Button type="submit" disabled={mutation.isPending} loading={mutation.isPending}>{mutation.isPending ? "Updating…" : "Reset password"}</Button>
          </form>
        </>}
        <div className="auth-footer"><Link href={realm === "company" ? "/company/login" : "/platform/login"}>Back to sign in</Link></div>
      </div></section>
    </main>
  );
}
