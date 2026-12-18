import {
  Briefcase,
  CheckSquare,
  FileText,
  FolderOpen,
  History,
  LayoutDashboard,
  ShieldCheck,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Owner Dashboard",
    icon: LayoutDashboard,
    roles: ["owner"],
  },
  {
    href: "/officer",
    label: "Officer Portal",
    icon: ShieldCheck,
    roles: ["officer", "owner"],
  },
  {
    href: "/clients",
    label: "Clients",
    icon: Users,
    roles: ["owner"],
  },
  {
    href: "/applications",
    label: "Visa Applications",
    icon: Briefcase,
    roles: ["owner", "officer"],
  },
  {
    href: "/documents",
    label: "Document Center",
    icon: FolderOpen,
    roles: ["owner", "officer"],
  },
  {
    href: "/tasks",
    label: "Task Management",
    icon: CheckSquare,
    roles: ["owner"],
  },
  {
    href: "/team",
    label: "Team & Roles",
    icon: Users,
    roles: ["owner"],
  },
  {
    href: "/automation",
    label: "Workflow Automation",
    icon: Zap,
    roles: ["owner"],
  },
  {
    href: "/audit",
    label: "Audit Logs",
    icon: History,
    roles: ["owner"],
  },
];

export const ROUTE_TITLES: Record<string, string> = {
  "/": "Owner Dashboard",
  "/officer": "Country Officer Portal",
  "/clients": "Client Directory",
  "/applications": "Visa Applications",
  "/documents": "Secure Document Center",
  "/tasks": "Task Management",
  "/team": "Team & Roles",
  "/automation": "Workflow Automation",
  "/audit": "Audit Logs",
};

export const ROUTE_ICONS: Record<string, LucideIcon> = {
  "/": LayoutDashboard,
  "/officer": ShieldCheck,
  "/clients": Users,
  "/applications": Briefcase,
  "/documents": FileText,
  "/tasks": CheckSquare,
};
