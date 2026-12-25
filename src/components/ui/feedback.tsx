"use client";

import { RefreshCcw } from "lucide-react";
import { Button } from "./primitives";

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return <div className="loading-state" role="status"><div className="spinner" /><span>{label}</span></div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="error-state" role="alert">
      <strong>Unable to load this information</strong>
      <p>{message}</p>
      {onRetry ? <Button variant="secondary" type="button" onClick={onRetry}><RefreshCcw size={15} /> Try again</Button> : null}
    </div>
  );
}

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return <div className="skeleton-list" aria-label="Loading content">{Array.from({ length: rows }, (_, index) => <div className="skeleton-row" key={index} />)}</div>;
}
