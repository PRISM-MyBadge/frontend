"use client";

import PullToRefreshComponent from "react-simple-pull-to-refresh";
import { RefreshCcw } from "lucide-react";
import type { ReactNode } from "react";

export function PullToRefresh({
  onRefresh,
  children,
  disabled,
}: {
  onRefresh: () => Promise<unknown> | unknown;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <PullToRefreshComponent
      isPullable={!disabled}
      onRefresh={async () => {
        await onRefresh();
      }}
      pullingContent={<span className="pull-refresh-message">Pull to refresh</span>}
      refreshingContent={
        <span className="pull-refresh-message">
          <RefreshCcw size={14} className="pull-refresh-spinner" />
          Refreshing
        </span>
      }
      pullDownThreshold={64}
      maxPullDownDistance={80}
    >
      <div>{children}</div>
    </PullToRefreshComponent>
  );
}
