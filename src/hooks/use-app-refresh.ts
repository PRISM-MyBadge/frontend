"use client";

import { useEffect, useRef } from "react";

type AppRefreshEvent = Event & { tasks: Promise<unknown>[] };

export function dispatchAppRefresh() {
  const event = Object.assign(new Event("app:refresh"), {
    tasks: [] as Promise<unknown>[],
  });
  window.dispatchEvent(event);
  return event.tasks;
}

export function useAppRefresh(onRefresh: () => Promise<unknown> | unknown) {
  const refreshRef = useRef(onRefresh);

  useEffect(() => {
    refreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    const handleRefresh = (event: Event) => {
      const refreshEvent = event as AppRefreshEvent;
      refreshEvent.tasks.push(
        Promise.resolve().then(() => refreshRef.current()),
      );
    };

    window.addEventListener("app:refresh", handleRefresh);
    return () => window.removeEventListener("app:refresh", handleRefresh);
  }, []);
}
