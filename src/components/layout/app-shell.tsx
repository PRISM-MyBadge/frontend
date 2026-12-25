"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { apiFetch } from "@/lib/api/client";
import { clearAuthTokens, getAccessToken, getRefreshToken } from "@/lib/auth/storage";
import type { AuthRealm } from "@/lib/auth/storage";

const companyLinks = [
  ["Overview", "/company/dashboard"],
  ["Employees", "/company/employees"],
  ["ID cards", "/company/id-cards"],
];

const platformLinks = [
  ["Overview", "/platform/dashboard"],
  ["Companies", "/platform/dashboard"],
];

export function AppShell({
  realm,
  title,
  children,
}: {
  realm: AuthRealm;
  title: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!getAccessToken(realm)) {
      router.replace(realm === "company" ? "/company/login" : "/platform/login");
      return;
    }
    const timer = window.setTimeout(() => setReady(true), 0);
    return () => window.clearTimeout(timer);
  }, [realm, router]);

  const links = realm === "company" ? companyLinks : platformLinks;

  async function logout() {
    const refreshToken = getRefreshToken(realm);
    if (refreshToken) {
      await apiFetch("/auth/" + realm + "/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      }, realm).catch(() => undefined);
    }
    clearAuthTokens(realm);
    router.replace(realm === "company" ? "/company/login" : "/platform/login");
  }

  if (!ready) return <main className="loading-screen"><div className="spinner" /></main>;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">P</span>
          <span>PRISM</span>
        </div>
        <nav className="side-nav" aria-label="Primary navigation">
          {links.map(([label, href]) => (
            <Link
              key={label}
              href={href}
              className={pathname === href || (href !== "/company/dashboard" && href !== "/platform/dashboard" && pathname.startsWith(href)) ? "active" : ""}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <button className="sidebar-user" type="button" onClick={logout}>
          <span className="avatar">P</span>
          <span><strong>{title}</strong><small>Sign out</small></span>
        </button>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button className="menu-button" type="button" aria-label="Open menu" onClick={() => setMenuOpen((value) => !value)}>Menu</button>
          <span className="topbar-context">{realm === "company" ? "Company workspace" : "Platform administration"}</span>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
