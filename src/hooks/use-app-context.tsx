"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AGENCIES, DEFAULT_OFFICER, DEFAULT_OWNER, USERS } from "@/data";
import { AUDIT_SEED, NOTIFICATIONS_SEED } from "@/data/audit";
import type { Agency, AppNotification, AuditEvent, User, UserRole } from "@/types";

export type AuditInput = Omit<AuditEvent, "id" | "timestamp">;
export type NotificationInput = Omit<AppNotification, "id" | "time" | "read">;

interface AppContextValue {
  role: UserRole;
  currentUser: User;
  officers: User[];
  agencies: Agency[];
  currentAgency: Agency;
  globalSearch: string;
  auditLog: AuditEvent[];
  notifications: AppNotification[];
  unreadCount: number;
  setRole: (role: UserRole) => void;
  setOfficerById: (officerId: string) => void;
  setAgencyById: (agencyId: string) => void;
  setGlobalSearch: (value: string) => void;
  canAccessApplication: (applicationId: string) => boolean;
  logEvent: (event: AuditInput, notification?: NotificationInput) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function formatNow() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function uniqueId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole>("owner");
  const [officerId, setOfficerId] = useState<string>(DEFAULT_OFFICER.id);
  const [agencyId, setAgencyId] = useState<string>(AGENCIES[0].id);
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [auditLog, setAuditLog] = useState<AuditEvent[]>(AUDIT_SEED);
  const [notifications, setNotifications] = useState<AppNotification[]>(NOTIFICATIONS_SEED);

  const officers = useMemo(() => USERS.filter((u) => u.role === "officer"), []);

  const currentUser = useMemo<User>(() => {
    if (role === "owner") return DEFAULT_OWNER;
    return officers.find((o) => o.id === officerId) ?? DEFAULT_OFFICER;
  }, [role, officerId, officers]);

  const currentAgency = useMemo<Agency>(() => {
    return AGENCIES.find((a) => a.id === agencyId) ?? AGENCIES[0];
  }, [agencyId]);

  const setRole = useCallback((nextRole: UserRole) => {
    setRoleState(nextRole);
  }, []);

  const setOfficerById = useCallback((nextId: string) => {
    setOfficerId(nextId);
    setRoleState("officer");
  }, []);

  const setAgencyById = useCallback((nextId: string) => {
    setAgencyId(nextId);
  }, []);

  const canAccessApplication = useCallback(
    (applicationId: string) => {
      if (role === "owner") return true;
      return currentUser.assignedApplicationIds.includes(applicationId);
    },
    [role, currentUser],
  );

  const logEvent = useCallback((event: AuditInput, notification?: NotificationInput) => {
    setAuditLog((prev) => [
      { id: uniqueId("aud"), timestamp: formatNow(), ...event },
      ...prev,
    ]);
    if (notification) {
      setNotifications((prev) => [
        { id: uniqueId("ntf"), time: "Just now", read: false, ...notification },
        ...prev,
      ]);
    }
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      role,
      currentUser,
      officers,
      agencies: AGENCIES,
      currentAgency,
      globalSearch,
      auditLog,
      notifications,
      unreadCount,
      setRole,
      setOfficerById,
      setAgencyById,
      setGlobalSearch,
      canAccessApplication,
      logEvent,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      role,
      currentUser,
      officers,
      currentAgency,
      globalSearch,
      auditLog,
      notifications,
      unreadCount,
      setRole,
      setOfficerById,
      setAgencyById,
      canAccessApplication,
      logEvent,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
