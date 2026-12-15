export type UserRole =
  | 'PLATFORM_SUPER_ADMIN'
  | 'BUSINESS_OWNER'
  | 'BUSINESS_ADMIN'
  | 'BRANCH_MANAGER'
  | 'CASHIER'
  | 'INVENTORY_OFFICER'
  | 'PROCUREMENT_OFFICER'
  | 'BUSINESS_ANALYST';

export interface NavItemConfig {
  href: string;
  label: string;
  iconName:
    | 'LayoutDashboard'
    | 'ShoppingCart'
    | 'Boxes'
    | 'BrainCircuit'
    | 'ShieldCheck'
    | 'Users'
    | 'ClipboardCheck'
    | 'Truck'
    | 'Package'
    | 'Building2'
    | 'Receipt'
    | 'ArrowLeftRight'
    | 'Activity'
    | 'FlaskConical'
    | 'FileText'
    | 'Database'
    | 'Sliders'
    | 'Wallet'
    | 'RotateCcw'
    | 'ScanLine';
}

export interface RoleDefinition {
  role: UserRole;
  label: string;
  shortTitle: string;
  personaName: string;
  demoEmail: string;
  assignedBranch: string | null;
  defaultRoute: string;
  allowedRoutes: string[];
  navItems: NavItemConfig[];
  responsibilitiesSummary: string;
}

export const ROLE_DEFINITIONS: Record<UserRole, RoleDefinition> = {
  PLATFORM_SUPER_ADMIN: {
    role: 'PLATFORM_SUPER_ADMIN',
    label: 'Platform Super Administrator',
    shortTitle: 'Platform Admin',
    personaName: 'Eric Ndayisenga',
    demoEmail: 'superadmin@srbis.rw',
    assignedBranch: null,
    defaultRoute: '/platform',
    allowedRoutes: [
      '/platform',
      '/platform/health',
      '/platform/database',
      '/platform/governance',
      '/platform/tests',
      '/platform/logs',
    ],
    navItems: [
      { href: '/platform', label: 'Tenant Registry', iconName: 'ShieldCheck' },
      { href: '/platform/governance', label: 'Governance & Flags', iconName: 'Sliders' },
      { href: '/platform/database', label: 'Database & Tables', iconName: 'Database' },
      { href: '/platform/health', label: 'Health & CLI Probe', iconName: 'Activity' },
      { href: '/platform/tests', label: 'Test Cases & QA', iconName: 'FlaskConical' },
      { href: '/platform/logs', label: 'System & Audit Logs', iconName: 'FileText' },
    ],
    responsibilitiesSummary:
      'Manages SRBIS platform settings, tenant registrations, and service health. No unrestricted access to tenant sales or stock.',
  },
  BUSINESS_OWNER: {
    role: 'BUSINESS_OWNER',
    label: 'Business Owner',
    shortTitle: 'Business Owner',
    personaName: 'Jean Paul Habimana',
    demoEmail: 'owner@kigalifresh.rw',
    assignedBranch: 'All Branches (4)',
    defaultRoute: '/',
    allowedRoutes: ['/', '/ai'],
    navItems: [
      { href: '/', label: 'Owner Dashboard', iconName: 'LayoutDashboard' },
      { href: '/ai', label: 'AI Alerts & Forecasts', iconName: 'BrainCircuit' },
    ],
    responsibilitiesSummary:
      'Monitors consolidated business-wide revenue, branch comparisons, financial performance, and AI executive alerts.',
  },
  BUSINESS_ADMIN: {
    role: 'BUSINESS_ADMIN',
    label: 'Business Administrator',
    shortTitle: 'Business Admin',
    personaName: 'Claire Mukamana',
    demoEmail: 'admin@kigalifresh.rw',
    assignedBranch: 'All Branches (4)',
    defaultRoute: '/admin',
    allowedRoutes: [
      '/admin',
      '/admin/products',
      '/admin/employees',
      '/admin/suppliers',
      '/admin/branches',
    ],
    navItems: [
      { href: '/admin', label: 'Admin Overview', iconName: 'LayoutDashboard' },
      { href: '/admin/products', label: 'Products & Barcodes', iconName: 'Package' },
      { href: '/admin/employees', label: 'Employees & Roles', iconName: 'Users' },
      { href: '/admin/suppliers', label: 'Suppliers Directory', iconName: 'Truck' },
      { href: '/admin/branches', label: 'Branches & Settings', iconName: 'Building2' },
    ],
    responsibilitiesSummary:
      'Manages employees and role assignments, product catalog & barcodes/QR, supplier directory, and branch configurations.',
  },
  BRANCH_MANAGER: {
    role: 'BRANCH_MANAGER',
    label: 'Branch Manager',
    shortTitle: 'Branch Manager',
    personaName: 'Patrick Mugisha',
    demoEmail: 'manager.kgl@kigalifresh.rw',
    assignedBranch: 'Kigali City Branch (KGL-01)',
    defaultRoute: '/branch-manager',
    allowedRoutes: ['/branch-manager', '/branch-manager/approvals', '/inventory'],
    navItems: [
      { href: '/branch-manager', label: 'Branch Overview', iconName: 'LayoutDashboard' },
      { href: '/branch-manager/approvals', label: 'Approvals Queue', iconName: 'ClipboardCheck' },
      { href: '/inventory', label: 'Branch Stock View', iconName: 'Boxes' },
    ],
    responsibilitiesSummary:
      'Oversees assigned branch sales, approves stock adjustments, branch transfers, and POS refund requests.',
  },
  CASHIER: {
    role: 'CASHIER',
    label: 'Cashier',
    shortTitle: 'Cashier',
    personaName: 'Aline Uwimana',
    demoEmail: 'cashier.kgl@kigalifresh.rw',
    assignedBranch: 'Kigali City Branch (KGL-01)',
    defaultRoute: '/pos',
    allowedRoutes: ['/pos', '/pos/sales', '/pos/shift', '/pos/returns', '/pos/lookup'],
    navItems: [
      { href: '/pos', label: 'POS Terminal', iconName: 'ShoppingCart' },
      { href: '/pos/sales', label: 'My Shift & Receipts', iconName: 'Receipt' },
      { href: '/pos/shift', label: 'Cash Register & Shift', iconName: 'Wallet' },
      { href: '/pos/returns', label: 'Returns & Refunds', iconName: 'RotateCcw' },
      { href: '/pos/lookup', label: 'Price & Code Checker', iconName: 'ScanLine' },
    ],
    responsibilitiesSummary:
      'Scans barcodes/QR codes, processes customer purchases, records payments (Cash, MoMo, Bank), and issues receipts.',
  },
  INVENTORY_OFFICER: {
    role: 'INVENTORY_OFFICER',
    label: 'Inventory Officer',
    shortTitle: 'Inventory Officer',
    personaName: 'Emmanuel Bizimana',
    demoEmail: 'inventory.kgl@kigalifresh.rw',
    assignedBranch: 'Kigali City Branch (KGL-01)',
    defaultRoute: '/inventory',
    allowedRoutes: ['/inventory', '/inventory/movements', '/inventory/adjustments'],
    navItems: [
      { href: '/inventory', label: 'Branch Stock', iconName: 'Boxes' },
      { href: '/inventory/movements', label: 'Stock Activity Ledger', iconName: 'Activity' },
      { href: '/inventory/adjustments', label: 'Adjustments & Transfers', iconName: 'ArrowLeftRight' },
    ],
    responsibilitiesSummary:
      'Tracks branch stock, monitors POS stock-out movements, conducts counts, requests adjustments, and prepares transfers.',
  },
  PROCUREMENT_OFFICER: {
    role: 'PROCUREMENT_OFFICER',
    label: 'Procurement Officer',
    shortTitle: 'Procurement Officer',
    personaName: 'Diane Ingabire',
    demoEmail: 'procurement@kigalifresh.rw',
    assignedBranch: 'Central Procurement',
    defaultRoute: '/procurement',
    allowedRoutes: ['/procurement', '/procurement/suppliers'],
    navItems: [
      { href: '/procurement', label: 'Purchase Orders', iconName: 'Truck' },
      { href: '/procurement/suppliers', label: 'Suppliers', iconName: 'Users' },
    ],
    responsibilitiesSummary:
      'Manages suppliers, prepares purchase orders, tracks PO approvals, and coordinates goods receiving.',
  },
  BUSINESS_ANALYST: {
    role: 'BUSINESS_ANALYST',
    label: 'Business Analyst',
    shortTitle: 'Business Analyst',
    personaName: 'Samuel Niyonzima',
    demoEmail: 'analyst@kigalifresh.rw',
    assignedBranch: 'All Branches (4)',
    defaultRoute: '/ai',
    allowedRoutes: ['/ai', '/'],
    navItems: [
      { href: '/ai', label: 'AI & BI Analytics', iconName: 'BrainCircuit' },
      { href: '/', label: 'Performance Reports', iconName: 'LayoutDashboard' },
    ],
    responsibilitiesSummary:
      'Analyzes sales trends, branch performance, FP-Growth purchasing patterns, anomaly alerts, and demand forecasts.',
  },
};

export const ALL_ROLES: RoleDefinition[] = Object.values(ROLE_DEFINITIONS);
