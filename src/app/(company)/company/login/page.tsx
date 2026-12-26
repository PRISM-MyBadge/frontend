"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button, Field, Input } from "@/components/ui/primitives";
import {
  loginSchema,
  type LoginRequest,
} from "@/features/auth/schemas/auth.schema";
import { useLogin } from "@/features/auth/hooks/use-login";
import Image from "next/image";

export default function CompanyLoginPage() {
  const router = useRouter();
  const login = useLogin("company");
  const form = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link className="auth-brand" href="/" aria-label="PRISM home">
          <Image src="/logo-text.png" alt="PRISM" width={200} height={200} priority />
        </Link>

        <div>
          <h2>Issue identity cards with confidence.</h2>
          <p>Manage employees and card lifecycles from one secure workspace.</p>
        </div>
      </section>
      <section className="auth-main">
        <div className="auth-card">
          <p className="eyebrow">Company workspace</p>
          <h1>Sign in</h1>
          <p>Use your organization account.</p>
          <form
            className="auth-form"
            onSubmit={form.handleSubmit((values) =>
              login.mutate(values, {
                onSuccess: () => router.replace("/company/dashboard"),
                onError: (error) => {
                  form.resetField("password");
                  toast.error(
                    (error as { message?: string })?.message ??
                      "Unable to sign in.",
                  );
                },
              }),
            )}
          >
            <Field
              label="Email address"
              error={form.formState.errors.email?.message}
            >
              <Input
                type="email"
                {...form.register("email")}
                autoComplete="email"
              />
            </Field>
            <Field
              label="Password"
              error={form.formState.errors.password?.message}
            >
              <Input
                type="password"
                {...form.register("password")}
                autoComplete="current-password"
              />
            </Field>
            <Button type="submit" disabled={login.isPending} loading={login.isPending}>
              {login.isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <div className="auth-footer">
            New organization?{" "}
            <Link href="/company/register">Register your company</Link>
          </div>
          <div className="auth-footer"><Link href="/company/forgot-password">Forgot your password?</Link></div>
        </div>
      </section>
    </main>
  );
}
