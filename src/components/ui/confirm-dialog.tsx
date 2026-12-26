"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Button } from "./primitives";

export function ConfirmDialog({
  open,
  title,
  description,
  children,
  confirmLabel,
  danger,
  pending = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  children?: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);
  if (!open) return null;
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" ref={dialogRef} tabIndex={-1}>
        <h2 id="dialog-title">{title}</h2>
        <p>{description}</p>
        {children ? <div className="confirm-dialog-content">{children}</div> : null}
        <div className="dialog-actions">
          <Button
            variant="secondary"
            type="button"
            onClick={onCancel}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            type="button"
            onClick={onConfirm}
            disabled={pending}
            aria-busy={pending}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
