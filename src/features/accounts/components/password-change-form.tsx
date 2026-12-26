"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button, Field, Input } from "@/components/ui/primitives";
import { changePassword } from "../api/account.api";
import { passwordChangeSchema, type PasswordChangeInput } from "../schemas/account.schema";
import { clearAuthTokens, type AuthRealm } from "@/lib/auth/storage";

export function PasswordChangeForm({ realm }: { realm: AuthRealm }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [visible, setVisible] = useState({ current: false, next: false, confirm: false });
  const form = useForm<PasswordChangeInput>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const mutation = useMutation({
    mutationFn: changePassword.bind(null, realm),
    onSuccess: () => {
      clearAuthTokens(realm);
      void queryClient.clear();
      toast.success("Password changed. Sign in again with your new password.");
      router.replace(realm === "company" ? "/company/login" : "/platform/login");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <form className="card-body account-password-form" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
      <p className="card-subtitle">After changing your password, you’ll be signed out of this account on all devices.</p>
      <Field label="Current password" error={form.formState.errors.currentPassword?.message}>
        <span className="password-control">
          <Input type={visible.current ? "text" : "password"} autoComplete="current-password" {...form.register("currentPassword")} />
          <button type="button" className="password-toggle" aria-label={visible.current ? "Hide current password" : "Show current password"} onClick={() => setVisible((value) => ({ ...value, current: !value.current }))}>{visible.current ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </span>
      </Field>
      <Field label="New password" hint="Use at least 8 characters." error={form.formState.errors.newPassword?.message}>
        <span className="password-control">
          <Input type={visible.next ? "text" : "password"} autoComplete="new-password" {...form.register("newPassword")} />
          <button type="button" className="password-toggle" aria-label={visible.next ? "Hide new password" : "Show new password"} onClick={() => setVisible((value) => ({ ...value, next: !value.next }))}>{visible.next ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </span>
      </Field>
      <Field label="Confirm new password" error={form.formState.errors.confirmPassword?.message}>
        <span className="password-control">
          <Input type={visible.confirm ? "text" : "password"} autoComplete="new-password" {...form.register("confirmPassword")} />
          <button type="button" className="password-toggle" aria-label={visible.confirm ? "Hide confirmation password" : "Show confirmation password"} onClick={() => setVisible((value) => ({ ...value, confirm: !value.confirm }))}>{visible.confirm ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </span>
      </Field>
      <div className="form-actions"><Button type="submit" disabled={mutation.isPending}><KeyRound size={15} />{mutation.isPending ? "Updating…" : "Change password"}</Button></div>
    </form>
  );
}
