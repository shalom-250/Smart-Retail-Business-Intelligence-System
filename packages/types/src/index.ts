export const UserRole = {
  PLATFORM_SUPER_ADMIN: 'PLATFORM_SUPER_ADMIN',
  BUSINESS_OWNER: 'BUSINESS_OWNER',
  BUSINESS_ADMIN: 'BUSINESS_ADMIN',
  BRANCH_MANAGER: 'BRANCH_MANAGER',
  CASHIER: 'CASHIER',
  INVENTORY_OFFICER: 'INVENTORY_OFFICER',
  PROCUREMENT_OFFICER: 'PROCUREMENT_OFFICER',
  BUSINESS_ANALYST: 'BUSINESS_ANALYST',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const PaymentMethod = {
  CASH: 'CASH',
  BANK: 'BANK',
  MOBILE_MONEY: 'MOBILE_MONEY',
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export type CurrencyCode = 'RWF';

export interface TenantContext {
  tenantId: string;
  branchId?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  timestamp: string;
}
