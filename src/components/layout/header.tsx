"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Menu,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useApp } from "@/hooks/use-app-context";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ROUTE_TITLES } from "./nav-config";
import { NotificationCenter } from "./notification-center";

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const pathname = usePathname();
  const {
    role,
    currentUser,
    officers,
    currentAgency,
    globalSearch,
    setRole,
    setOfficerById,
    setGlobalSearch,
  } = useApp();

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const segments = pathname.split("/").filter(Boolean);
  const basePath = segments.length > 0 ? `/${segments[0]}` : "/";
  const baseTitle = ROUTE_TITLES[basePath] ?? "Workspace";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface px-4 md:px-6">
      {/* Left: Mobile menu button + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-secondary hover:bg-surface-muted md:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          <span className="hidden truncate text-muted lg:inline">{currentAgency.name}</span>
          <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-muted lg:inline" aria-hidden="true" />
          <Link
            href={basePath}
            className="truncate font-semibold text-foreground hover:text-primary"
          >
            {baseTitle}
          </Link>
          {segments.length > 1 && (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
              <span className="truncate text-muted">{segments[1]}</span>
            </>
          )}
        </nav>
      </div>

      {/* Center: Global search (hidden on very small screens) */}
      <div className="hidden max-w-md flex-1 sm:block">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search clients, visa references, documents..."
            aria-label="Global search"
            className="h-9 w-full rounded-lg border border-border bg-surface-muted/70 pl-9 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Right: Role Switcher + User Menu */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Role Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setRoleMenuOpen((prev) => !prev);
              setUserMenuOpen(false);
            }}
            aria-expanded={roleMenuOpen}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-strong bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted sm:px-3"
          >
            {role === "owner" ? (
              <UserCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 text-info" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {role === "owner" ? "Agency Owner" : "Country Officer"}
            </span>
            <Badge tone={role === "owner" ? "primary" : "info"} className="sm:hidden">
              {role === "owner" ? "Owner" : "Officer"}
            </Badge>
            <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          </button>

          {roleMenuOpen && (
            <div className="absolute right-0 top-full z-40 mt-1.5 w-64 rounded-xl border border-border bg-surface p-1.5 shadow-dropdown">
              <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                Preview Role (No Auth)
              </p>

              <button
                type="button"
                onClick={() => {
                  setRole("owner");
                  setRoleMenuOpen(false);
                }}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                  role === "owner" ? "bg-primary-soft text-primary" : "hover:bg-surface-muted",
                )}
              >
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold">Agency Owner</p>
                  <p className="text-[11px] text-muted">Full agency access</p>
                </div>
              </button>

              <div className="my-1 border-t border-border" />
              <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                Country Processing Officers
              </p>

              {officers.map((officer) => {
                const selected = role === "officer" && currentUser.id === officer.id;
                return (
                  <button
                    key={officer.id}
                    type="button"
                    onClick={() => {
                      setOfficerById(officer.id);
                      setRoleMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                      selected ? "bg-info-soft text-info" : "hover:bg-surface-muted",
                    )}
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{officer.name}</p>
                      <p className="truncate text-[11px] text-muted">
                        {officer.assignedApplicationIds.length} assigned cases
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Notification Center */}
        <NotificationCenter />

        {/* User Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen((prev) => !prev);
              setRoleMenuOpen(false);
            }}
            aria-expanded={userMenuOpen}
            className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-surface-muted"
          >
            <Avatar name={currentUser.name} size="sm" />
            <div className="hidden text-left lg:block">
              <p className="text-xs font-semibold leading-tight text-foreground">
                {currentUser.name}
              </p>
              <p className="text-[11px] leading-tight text-muted">
                {role === "owner" ? "Owner" : currentUser.countrySpecialty ?? "Officer"}
              </p>
            </div>
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full z-40 mt-1.5 w-60 rounded-xl border border-border bg-surface p-3 shadow-dropdown">
              <div className="flex items-center gap-2.5 border-b border-border pb-3">
                <Avatar name={currentUser.name} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {currentUser.name}
                  </p>
                  <p className="truncate text-xs text-muted">{currentUser.email}</p>
                </div>
              </div>
              <div className="mt-2.5 space-y-1 text-xs text-secondary">
                <p>
                  <span className="text-muted">Title:</span> {currentUser.title}
                </p>
                <p>
                  <span className="text-muted">Agency:</span> {currentAgency.name}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
