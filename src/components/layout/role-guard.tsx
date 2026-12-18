"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useApp } from "@/hooks/use-app-context";
import { RestrictedAccess } from "@/components/shared/state-views";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  title?: string;
  description?: string;
}

export function RoleGuard({
  allowedRoles,
  children,
  title = "Owner-only workspace",
  description = "You are currently viewing as a Country Processing Officer. Switch to Agency Owner or return to your Officer Portal to view assigned cases.",
}: RoleGuardProps) {
  const { role, setRole } = useApp();

  if (!allowedRoles.includes(role)) {
    return (
      <div className="mx-auto max-w-xl py-10">
        <RestrictedAccess
          title={title}
          description={description}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Link href="/officer">
                <Button size="sm">Go to Officer Portal</Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => setRole("owner")}>
                Switch to Agency Owner
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}
