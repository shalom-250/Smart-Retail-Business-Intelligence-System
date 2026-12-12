export enum UserRole {
  PLATFORM_SUPER_ADMIN = 'PLATFORM_SUPER_ADMIN',
  BUSINESS_OWNER = 'BUSINESS_OWNER',
  BUSINESS_ADMIN = 'BUSINESS_ADMIN',
  BRANCH_MANAGER = 'BRANCH_MANAGER',
  CASHIER = 'CASHIER',
  INVENTORY_OFFICER = 'INVENTORY_OFFICER',
  PROCUREMENT_OFFICER = 'PROCUREMENT_OFFICER',
  BUSINESS_ANALYST = 'BUSINESS_ANALYST',
}

export enum PaymentMethod {
  CASH = 'CASH',
  BANK = 'BANK',
  MOBILE_MONEY = 'MOBILE_MONEY',
}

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
