'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ApiSession,
  getApiSession,
  loginWithBackend,
  setApiSession,
} from '@/lib/api-client';
import { ROLE_DEFINITIONS, RoleDefinition, UserRole } from '@/lib/rbac';

const STORAGE_KEY = 'srbis_active_role';

interface RoleContextValue {
  activeRole: UserRole | null;
  roleDef: RoleDefinition;
  apiSession: ApiSession | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  loginAsRole: (role: UserRole) => Promise<void>;
  loginWithCredentials: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [apiSession, setLocalApiSession] = useState<ApiSession | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as UserRole | null;
    if (saved && ROLE_DEFINITIONS[saved]) {
      setActiveRole(saved);
    }
    setLocalApiSession(getApiSession());
    setIsHydrated(true);
  }, []);

  const loginAsRole = async (role: UserRole) => {
    const def = ROLE_DEFINITIONS[role];
    // Try real backend JWT login for seeded accounts; fall back to demo mode if unavailable
    try {
      const session = await loginWithBackend(def.demoEmail, 'Srbis@2026!');
      setLocalApiSession(session);
    } catch {
      setApiSession(null);
      setLocalApiSession(null);
    }
    window.localStorage.setItem(STORAGE_KEY, role);
    setActiveRole(role);
    router.push(def.defaultRoute);
  };

  const loginWithCredentials = async (email: string, password: string) => {
    try {
      const session = await loginWithBackend(email, password);
      const role = session.user.role as UserRole;
      if (!ROLE_DEFINITIONS[role]) {
        throw new Error(`Unsupported role: ${role}`);
      }
      setLocalApiSession(session);
      window.localStorage.setItem(STORAGE_KEY, role);
      setActiveRole(role);
      router.push(ROLE_DEFINITIONS[role].defaultRoute);
      return;
    } catch (err) {
      // Fallback to demo email match if backend is offline
      const matched = Object.values(ROLE_DEFINITIONS).find(
        (r) => r.demoEmail.toLowerCase() === email.trim().toLowerCase(),
      );
      if (!matched) {
        throw err instanceof Error ? err : new Error('Invalid credentials');
      }
      setApiSession(null);
      setLocalApiSession(null);
      window.localStorage.setItem(STORAGE_KEY, matched.role);
      setActiveRole(matched.role);
      router.push(matched.defaultRoute);
    }
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setApiSession(null);
    setLocalApiSession(null);
    setActiveRole(null);
    router.push('/login');
  };

  const roleDef = activeRole ? ROLE_DEFINITIONS[activeRole] : ROLE_DEFINITIONS.CASHIER;

  return (
    <RoleContext.Provider
      value={{
        activeRole,
        roleDef,
        apiSession,
        isAuthenticated: activeRole !== null,
        isHydrated,
        loginAsRole,
        loginWithCredentials,
        logout,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return ctx;
}
