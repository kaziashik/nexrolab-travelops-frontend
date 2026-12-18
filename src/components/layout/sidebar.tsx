"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Check, ChevronDown, ChevronLeft, ChevronRight, Globe2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useApp } from "@/hooks/use-app-context";
import { NAV_ITEMS } from "./nav-config";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { role, agencies, currentAgency, setAgencyById } = useApp();
  const [agencyMenuOpen, setAgencyMenuOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const renderContent = (isCollapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col bg-sidebar text-slate-200">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <Link
          href={role === "owner" ? "/" : "/officer"}
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
            <Globe2 className="h-4 w-4" aria-hidden="true" />
          </span>
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-white">
                TravelOps
              </p>
              <p className="truncate text-[11px] text-slate-400">Enterprise SaaS</p>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-sidebar-hover hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-sidebar-hover hover:text-white md:inline-flex"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Agency switcher */}
      <div className="relative border-b border-slate-800 p-3">
        <button
          type="button"
          onClick={() => setAgencyMenuOpen((prev) => !prev)}
          aria-expanded={agencyMenuOpen}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg bg-slate-800/70 px-2.5 py-2 text-left transition-colors hover:bg-sidebar-hover",
            isCollapsed && "justify-center px-0",
          )}
          title={currentAgency.name}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-700 text-xs font-semibold text-white">
            {currentAgency.code}
          </span>
          {!isCollapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-white">{currentAgency.name}</p>
                <p className="truncate text-[11px] text-slate-400">{currentAgency.headquarters}</p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            </>
          )}
        </button>

        {agencyMenuOpen && (
          <div className="absolute left-3 right-3 top-full z-30 mt-1 rounded-lg border border-slate-700 bg-slate-900 p-1.5 shadow-dropdown">
            <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Switch Agency
            </p>
            {agencies.map((agency) => {
              const selected = agency.id === currentAgency.id;
              return (
                <button
                  key={agency.id}
                  type="button"
                  onClick={() => {
                    setAgencyById(agency.id);
                    setAgencyMenuOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                    selected
                      ? "bg-primary/20 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white",
                  )}
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="flex-1 truncate">{agency.name}</span>
                  {selected && <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Navigation links */}
      <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
        {!isCollapsed && (
          <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {role === "owner" ? "Agency Operations" : "Officer Workspace"}
          </p>
        )}
        {visibleItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={isMobile ? onCloseMobile : undefined}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isCollapsed && "justify-center px-0",
                isActive
                  ? "bg-sidebar-active text-white shadow-sm"
                  : "text-slate-300 hover:bg-sidebar-hover hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer role indicator */}
      {!isCollapsed && (
        <div className="border-t border-slate-800 p-3">
          <div className="rounded-lg bg-slate-800/60 px-3 py-2 text-xs">
            <p className="font-medium text-slate-200">
              {role === "owner" ? "Agency Owner View" : "Officer Restricted View"}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {role === "owner"
                ? "Full multi-tenant agency access"
                : "Assigned applications & docs only"}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet sidebar (md+) */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-slate-800 transition-all duration-200 md:block",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div className="sticky top-0 h-screen">{renderContent(collapsed)}</div>
      </aside>

      {/* Mobile navigation drawer (<md) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-slate-900/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative h-full w-72 max-w-[85vw] shadow-dropdown">
            {renderContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
