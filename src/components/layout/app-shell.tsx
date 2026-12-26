"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  ChevronDown,
  Command,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
  Settings,
  UserCircle,
  UserCog,
} from "lucide-react";
import { getAccessToken } from "@/lib/auth/storage";
import type { AuthRealm } from "@/lib/auth/storage";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { dispatchAppRefresh } from "@/hooks/use-app-refresh";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { getCompanyMe } from "@/features/auth/api/auth.api";

const companyLinks = [
  { label: "Overview", href: "/company/dashboard", icon: LayoutDashboard },
  { label: "Employees", href: "/company/employees", icon: Users },
  { label: "ID cards", href: "/company/id-cards", icon: CreditCard },
  { label: "User management", href: "/company/users", icon: UserCog, ownersOnly: true },
  { label: "Company settings", href: "/company/settings", icon: Settings },
  { label: "My profile", href: "/company/profile", icon: UserCircle },
];

const platformLinks = [
  { label: "Overview", href: "/platform/dashboard", icon: LayoutDashboard },
  { label: "Companies", href: "/platform/dashboard", icon: Building2 },
  { label: "Platform profile", href: "/platform/profile", icon: UserCircle },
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
  const queryClient = useQueryClient();
  const logout = useLogout(realm);
  const companyMe = useQuery({
    queryKey: ["company-me"],
    queryFn: getCompanyMe,
    enabled: realm === "company",
    staleTime: 60_000,
  });

  async function refreshApp() {
    const appRefreshTasks = dispatchAppRefresh();
    await Promise.all([
      queryClient.refetchQueries({ type: "active" }),
      ...appRefreshTasks,
    ]);
  }

  useEffect(() => {
    if (!getAccessToken(realm)) {
      router.replace(
        realm === "company" ? "/company/login" : "/platform/login",
      );
      return;
    }
    const timer = window.setTimeout(() => setReady(true), 0);
    return () => window.clearTimeout(timer);
  }, [realm, router]);

  const links = realm === "company"
    ? companyLinks.filter((link) => !("ownersOnly" in link) || companyMe.data?.role === "OWNER")
    : platformLinks;
  const initials = title
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (!ready)
    return (
      <main className="loading-screen">
        <div className="spinner" />
      </main>
    );

  return (
    <div className="app-shell">
      {menuOpen ? (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <Link
            className="brand-lockup"
            href={
              realm === "company" ? "/company/dashboard" : "/platform/dashboard"
            }
            onClick={() => setMenuOpen(false)}
          >
            <Image
              src="/logo.png"
              alt="Company login illustration"
              width={80}
              height={80}
            />
            <span className="brand-word">PRISM</span>
          </Link>
          <button
            className="sidebar-close"
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-switcher">
          <span className="workspace-symbol">
            {realm === "company" ? (
              <Building2 size={16} />
            ) : (
              <Command size={16} />
            )}
          </span>
          <span className="workspace-copy">
            <small>WORKSPACE</small>
            <strong>
              {realm === "company" ? "Organization" : "Platform admin"}
            </strong>
          </span>
          <ChevronDown size={15} />
        </div>
        <span className="nav-section-label">WORKSPACE</span>
        <nav className="side-nav" aria-label="Primary navigation">
          {links.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className={
                pathname === href ||
                pathname.startsWith(`${href}/`) ||
                (realm === "platform" &&
                  label === "Companies" &&
                  pathname.startsWith("/platform/companies"))
                  ? "active"
                  : ""
              }
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-trust">
            <span className="trust-dot" />
            <span>
              <strong>Workspace secured</strong>
              <small>Session protected</small>
            </span>
          </div>
          <button
            className="sidebar-user"
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            <span className="avatar">{initials || "P"}</span>
            <span className="user-copy">
              <strong>{title}</strong>
              <small>{logout.isPending ? "Signing out…" : "Account"}</small>
            </span>
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button
            className="menu-button"
            type="button"
            aria-label="Open menu"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <Menu size={19} />
          </button>
          <div className="topbar-crumb">
            <span>PRISM</span>
            <span className="crumb-slash">/</span>
            <strong>
              {realm === "company" ? "Workspace" : "Administration"}
            </strong>
          </div>
          <div className="topbar-right">
            <span className="topbar-secure">
              <span className="trust-dot" />
              Secure workspace
            </span>
            <span className="topbar-avatar">{initials || "P"}</span>
          </div>
        </header>
        <main className="content">
          <PullToRefresh onRefresh={refreshApp}>{children}</PullToRefresh>
        </main>
      </div>
    </div>
  );
}
