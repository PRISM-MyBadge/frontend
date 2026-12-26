"use client";

import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { LoaderCircle } from "lucide-react";

export function Button({
  variant = "primary",
  className = "",
  loading = false,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
}) {
  return (
    <button
      className={`btn btn-${variant} ${className}`}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <LoaderCircle className="btn-spinner" size={16} aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`field ${props.className ?? ""}`} {...props} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`field ${props.className ?? ""}`} {...props} />;
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="field-group">
      <span className="field-label">
        {label} {hint ? <span className="field-hint">({hint})</span> : null}
      </span>
      {children}
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const statusTokens = new Set(status.toUpperCase().split(/[^A-Z0-9]+/));
  const includesAny = (values: string[]) =>
    values.some((value) => statusTokens.has(value));
  const tone = includesAny([
    "INACTIVE",
    "REJECTED",
    "REVOKED",
    "SUSPENDED",
    "FLAGGED",
    "EXPIRED",
    "INVALID",
    "FAILED",
    "BLOCKED",
  ])
    ? "danger"
    : includesAny(["PENDING"])
      ? "pending"
      : includesAny([
            "ACTIVE",
            "VERIFIED",
            "CLEAR",
            "APPROVED",
            "ISSUED",
            "SUCCESS",
          ])
        ? "success"
        : "neutral";
  return (
    <span className={`status status-${tone}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {description ? <p className="page-description">{description}</p> : null}
      </div>
      {action ? <div className="page-action">{action}</div> : null}
    </header>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-mark" aria-hidden="true">
        PR
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
