'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ROLE_DEFINITIONS, RoleDefinition, UserRole } from '@/lib/rbac';

const STORAGE_KEY = 'srbis_active_role';

interface RoleContextValue {
  activeRole: UserRole | null;
  roleDef: RoleDefinition;
  isAuthenticated: boolean;
  isHydrated: boolean;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as UserRole | null;
    if (saved && ROLE_DEFINITIONS[saved]) {
      setActiveRole(saved);
    }
    setIsHydrated(true);
  }, []);

  const loginAsRole = (role: UserRole) => {
    window.localStorage.setItem(STORAGE_KEY, role);
    setActiveRole(role);
    router.push(ROLE_DEFINITIONS[role].defaultRoute);
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setActiveRole(null);
    router.push('/login');
  };

  const roleDef = activeRole ? ROLE_DEFINITIONS[activeRole] : ROLE_DEFINITIONS.CASHIER;

  return (
    <RoleContext.Provider
      value={{
        activeRole,
        roleDef,
        isAuthenticated: activeRole !== null,
        isHydrated,
        loginAsRole,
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
