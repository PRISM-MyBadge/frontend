"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Building2,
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
import { getPlatformProfile } from "@/features/accounts/api/account.api";
import { accountKeys } from "@/features/accounts/api/account.query";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Avatar } from "@/components/ui/avatar";
import { getApiAssetUrl } from "@/lib/api/assets";

const companyLinks = [
  { label: "Overview", href: "/company/dashboard", icon: LayoutDashboard },
  { label: "Employees", href: "/company/employees", icon: Users },
  { label: "ID cards", href: "/company/id-cards", icon: CreditCard },
  {
    label: "User management",
    href: "/company/users",
    icon: UserCog,
    ownersOnly: true,
  },
  { label: "Company settings", href: "/company/settings", icon: Settings },
  { label: "My profile", href: "/company/profile", icon: UserCircle },
];

const platformLinks = [
  { label: "Overview", href: "/platform/dashboard", icon: LayoutDashboard },
  { label: "Companies", href: "/platform/companies", icon: Building2 },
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const queryClient = useQueryClient();
  const logout = useLogout(realm);
  const companyMe = useQuery({
    queryKey: ["company-me"],
    queryFn: getCompanyMe,
    enabled: realm === "company",
    staleTime: 60_000,
  });
  const platformProfile = useQuery({
    queryKey: accountKeys.platformProfile,
    queryFn: getPlatformProfile,
    enabled: realm === "platform",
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

  useEffect(() => {
    function closeMenus(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setProfileMenuOpen(false);
      setMenuOpen(false);
      setConfirmLogout(false);
    }
    window.addEventListener("keydown", closeMenus);
    return () => window.removeEventListener("keydown", closeMenus);
  }, []);

  const links =
    realm === "company"
      ? companyLinks.filter(
          (link) => !("ownersOnly" in link) || companyMe.data?.role === "OWNER",
        )
      : platformLinks;
  const activeLink = [...links]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (link) => pathname === link.href || pathname.startsWith(`${link.href}/`),
    );
  const homeHref =
    realm === "company" ? "/company/dashboard" : "/platform/dashboard";
  const account = realm === "company" ? companyMe.data : platformProfile.data;
  const accountName = account?.name ?? title;
  const accountEmail = account?.email ?? "";
  const workspaceName =
    realm === "company"
      ? (companyMe.data?.company.name ?? "Organization")
      : "Platform admin";
  const initials = accountName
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
          <span
            className="workspace-symbol"
            aria-label={`${workspaceName} image`}
          >
            {realm === "company" ? (
              <Avatar
                name={workspaceName}
                src={getApiAssetUrl(companyMe.data?.company.logoUrl)}
                size={32}
                className="workspace-avatar"
              />
            ) : (
              <Image src="/logo.png" alt="" width={28} height={28} />
            )}
          </span>
          <span className="workspace-copy">
            <strong>{workspaceName}</strong>
          </span>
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
          <button
            className="sidebar-user"
            type="button"
            onClick={() => setConfirmLogout(true)}
            disabled={logout.isPending}
          >
            <Avatar
              name={accountName || initials || "P"}
              className="avatar"
              size={36}
            />
            <span className="user-copy">
              <strong>{accountName}</strong>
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
            <Link href={homeHref}>
              {realm === "company" ? workspaceName : "PRISM"}
            </Link>
            <span className="crumb-slash">/</span>
            <Link href={activeLink?.href ?? homeHref}>
              {activeLink?.label ??
                (realm === "company" ? "Workspace" : "Administration")}
            </Link>
          </div>
          <div className="topbar-right">
            <span className="topbar-secure">{accountName}</span>
            <div className="profile-menu-wrap">
              <button
                className="topbar-avatar"
                type="button"
                aria-label="Open account menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((open) => !open)}
              >
                <Avatar
                  name={accountName || initials || "P"}
                  size={32}
                  className="topbar-avatar-content"
                />
              </button>
              {profileMenuOpen ? (
                <div className="profile-menu">
                  <div className="profile-menu-identity">
                    <strong>{accountName}</strong>
                    {accountEmail ? <small>{accountEmail}</small> : null}
                  </div>
                  <Link
                    href={
                      realm === "company"
                        ? "/company/profile"
                        : "/platform/profile"
                    }
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <UserCircle size={16} />
                    My profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setConfirmLogout(true);
                    }}
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>
        <main className="content">
          <PullToRefresh onRefresh={refreshApp}>{children}</PullToRefresh>
        </main>
      </div>
      <ConfirmDialog
        open={confirmLogout}
        title="Sign out?"
        description="You will need to sign in again to access this workspace."
        confirmLabel={logout.isPending ? "Signing out…" : "Sign out"}
        danger
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => logout.mutate()}
      />
    </div>
  );
}
