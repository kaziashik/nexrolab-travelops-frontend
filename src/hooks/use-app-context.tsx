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
import type { Agency, User, UserRole } from "@/types";

interface AppContextValue {
  role: UserRole;
  currentUser: User;
  officers: User[];
  agencies: Agency[];
  currentAgency: Agency;
  globalSearch: string;
  setRole: (role: UserRole) => void;
  setOfficerById: (officerId: string) => void;
  setAgencyById: (agencyId: string) => void;
  setGlobalSearch: (value: string) => void;
  canAccessApplication: (applicationId: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole>("owner");
  const [officerId, setOfficerId] = useState<string>(DEFAULT_OFFICER.id);
  const [agencyId, setAgencyId] = useState<string>(AGENCIES[0].id);
  const [globalSearch, setGlobalSearch] = useState<string>("");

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

  const value = useMemo<AppContextValue>(
    () => ({
      role,
      currentUser,
      officers,
      agencies: AGENCIES,
      currentAgency,
      globalSearch,
      setRole,
      setOfficerById,
      setAgencyById,
      setGlobalSearch,
      canAccessApplication,
    }),
    [
      role,
      currentUser,
      officers,
      currentAgency,
      globalSearch,
      setRole,
      setOfficerById,
      setAgencyById,
      canAccessApplication,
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
