export interface BranchInfo {
  id: string;
  name: string;
  code: string;
  location: string;
  revenueRwf: number;
  targetRwf: number;
  ordersCount: number;
  growthPct: number;
}

export interface ProductItem {
  id: string;
  sku: string;
  barcode: string;
  codeType?: 'BARCODE' | 'QR';
  name: string;
  category: 'Food & Beverage' | 'Dairy' | 'Grains & Staples' | 'Household' | 'Personal Care';
  unit: string;
  costPriceRwf: number;
  sellingPriceRwf: number;
  stock: number;
  incoming: number;
  reorderLevel: number;
  expiryDate: string | null;
  branchCode: string;
  monthlyRevenueRwf: number;
  lastLowDate: string;
}

export interface AnomalyAlert {
  id: string;
  type: 'SALES' | 'INVENTORY';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  branchName: string;
  title: string;
  explanation: string;
  detectedAt: string;
  status: 'OPEN' | 'UNDER_REVIEW' | 'ACKNOWLEDGED';
}

export interface BasketRule {
  id: string;
  antecedent: string;
  consequent: string;
  supportPct: number;
  confidencePct: number;
  lift: number;
}

export interface ForecastModelMetric {
  model: string;
  mae: number;
  rmse: number;
  r2Score: number;
  accuracyPct: number;
  rank: number;
}

export const DEMO_TENANT = {
  name: 'Kigali Fresh Supermarket',
  owner: 'Jean Paul Habimana',
  role: 'Business Owner',
  currency: 'RWF',
};

export const DEMO_BRANCHES: BranchInfo[] = [
  {
    id: 'br-kgl',
    name: 'Kigali City Branch',
    code: 'KGL-01',
    location: 'Nyarugenge, Kigali',
    revenueRwf: 18450000,
    targetRwf: 22000000,
    ordersCount: 4820,
    growthPct: 16,
  },
  {
    id: 'br-rem',
    name: 'Remera Branch',
    code: 'REM-02',
    location: 'Gasabo, Kigali',
    revenueRwf: 14280000,
    targetRwf: 18000000,
    ordersCount: 3640,
    growthPct: 12,
  },
  {
    id: 'br-huy',
    name: 'Huye Main Branch',
    code: 'HUY-03',
    location: 'Huye, Southern Province',
    revenueRwf: 9620000,
    targetRwf: 13000000,
    ordersCount: 2150,
    growthPct: 8,
  },
  {
    id: 'br-mus',
    name: 'Musanze Branch',
    code: 'MUS-04',
    location: 'Musanze, Northern Province',
    revenueRwf: 7840000,
    targetRwf: 11000000,
    ordersCount: 1640,
    growthPct: -3,
  },
];

export const SALES_TRENDS_MONTHLY = [
  { month: 'Jan', current: 42, previous: 50 },
  { month: 'Feb', current: 34, previous: 38 },
  { month: 'Mar', current: 36, previous: 37 },
  { month: 'Apr', current: 54, previous: 29 },
  { month: 'May', current: 55, previous: 30 },
  { month: 'Jun', current: 74, previous: 28 },
  { month: 'Jul', current: 78, previous: 48 },
  { month: 'Aug', current: 76, previous: 49 },
  { month: 'Sep', current: 52, previous: 50 },
  { month: 'Oct', current: 44, previous: 61 },
  { month: 'Nov', current: 58, previous: 59 },
  { month: 'Dec', current: 64, previous: 46 },
];

export const DEMO_PRODUCTS: ProductItem[] = [
  {
    id: 'prd-001',
    sku: 'SKU-1001',
    barcode: '6161100100011',
    name: 'Inyange Fresh Milk (1L)',
    category: 'Dairy',
    unit: '1L Pack',
    costPriceRwf: 1150,
    sellingPriceRwf: 1500,
    stock: 18,
    incoming: 60,
    reorderLevel: 30,
    expiryDate: '2026-12-18',
    branchCode: 'KGL-01',
    monthlyRevenueRwf: 3420000,
    lastLowDate: 'Dec 09, 2026',
  },
  {
    id: 'prd-002',
    sku: 'SKU-1002',
    barcode: '6161100100028',
    name: 'Basmati Rice (5Kg)',
    category: 'Grains & Staples',
    unit: '5Kg Bag',
    costPriceRwf: 8200,
    sellingPriceRwf: 10500,
    stock: 95,
    incoming: 40,
    reorderLevel: 25,
    expiryDate: '2027-08-30',
    branchCode: 'KGL-01',
    monthlyRevenueRwf: 5500000,
    lastLowDate: 'Nov 24, 2026',
  },
  {
    id: 'prd-003',
    sku: 'SKU-1003',
    barcode: '6161100100035',
    name: 'Kigali Brown Eggs (Tray 30)',
    category: 'Dairy',
    unit: 'Tray',
    costPriceRwf: 4100,
    sellingPriceRwf: 5000,
    stock: 12,
    incoming: 50,
    reorderLevel: 20,
    expiryDate: '2026-12-20',
    branchCode: 'REM-02',
    monthlyRevenueRwf: 2850000,
    lastLowDate: 'Dec 11, 2026',
  },
  {
    id: 'prd-004',
    sku: 'SKU-1004',
    barcode: '6161100100042',
    name: 'Inyange Mineral Water (500ml)',
    category: 'Food & Beverage',
    unit: 'Bottle',
    costPriceRwf: 280,
    sellingPriceRwf: 500,
    stock: 340,
    incoming: 120,
    reorderLevel: 80,
    expiryDate: '2027-11-15',
    branchCode: 'KGL-01',
    monthlyRevenueRwf: 1920000,
    lastLowDate: 'Oct 18, 2026',
  },
  {
    id: 'prd-005',
    sku: 'SKU-1005',
    barcode: '6161100100059',
    name: 'Azam Wheat Flour (2Kg)',
    category: 'Grains & Staples',
    unit: '2Kg Pack',
    costPriceRwf: 2100,
    sellingPriceRwf: 2700,
    stock: 0,
    incoming: 100,
    reorderLevel: 35,
    expiryDate: '2027-05-12',
    branchCode: 'HUY-03',
    monthlyRevenueRwf: 2430000,
    lastLowDate: 'Dec 12, 2026',
  },
  {
    id: 'prd-006',
    sku: 'SKU-1006',
    barcode: '6161100100066',
    name: 'Rwanda Arabica Coffee (250g)',
    category: 'Food & Beverage',
    unit: 'Pack',
    costPriceRwf: 3400,
    sellingPriceRwf: 4800,
    stock: 64,
    incoming: 0,
    reorderLevel: 15,
    expiryDate: '2027-09-01',
    branchCode: 'KGL-01',
    monthlyRevenueRwf: 1680000,
    lastLowDate: 'Nov 02, 2026',
  },
  {
    id: 'prd-007',
    sku: 'SKU-1007',
    barcode: '6161100100073',
    name: 'Sunlight Washing Powder (1Kg)',
    category: 'Household',
    unit: '1Kg Pack',
    costPriceRwf: 2300,
    sellingPriceRwf: 3100,
    stock: 48,
    incoming: 30,
    reorderLevel: 20,
    expiryDate: null,
    branchCode: 'REM-02',
    monthlyRevenueRwf: 1490000,
    lastLowDate: 'Nov 19, 2026',
  },
  {
    id: 'prd-008',
    sku: 'SKU-1008',
    barcode: '6161100100080',
    name: 'Colgate Herbal Toothpaste (100ml)',
    category: 'Personal Care',
    unit: 'Tube',
    costPriceRwf: 1200,
    sellingPriceRwf: 1800,
    stock: 14,
    incoming: 45,
    reorderLevel: 25,
    expiryDate: '2027-03-25',
    branchCode: 'MUS-04',
    monthlyRevenueRwf: 1120000,
    lastLowDate: 'Dec 10, 2026',
  },
];

export const DEMO_ANOMALIES: AnomalyAlert[] = [
  {
    id: 'ano-01',
    type: 'SALES',
    severity: 'HIGH',
    branchName: 'Remera Branch',
    title: 'Unusual Late-Evening Discount Spike (+38%)',
    explanation:
      'Isolation Forest flagged 14 POS transactions between 20:30–21:45 with average discounts of 22% vs. 4.1% historical baseline.',
    detectedAt: '2026-12-12 19:15',
    status: 'OPEN',
  },
  {
    id: 'ano-02',
    type: 'INVENTORY',
    severity: 'HIGH',
    branchName: 'Kigali City Branch',
    title: 'Physical Count Variance on Inyange Fresh Milk (1L)',
    explanation:
      'System ledger recorded 34 units, physical stocktake counted 18 units (-16 units variance) across 2 consecutive shifts.',
    detectedAt: '2026-12-12 16:40',
    status: 'UNDER_REVIEW',
  },
  {
    id: 'ano-03',
    type: 'SALES',
    severity: 'MEDIUM',
    branchName: 'Huye Main Branch',
    title: 'Sudden Demand Surge on Azam Wheat Flour (2Kg)',
    explanation:
      'Daily unit velocity reached 3.4x the 30-day rolling mean, depleting branch safety stock.',
    detectedAt: '2026-12-12 11:20',
    status: 'ACKNOWLEDGED',
  },
];

export const DEMO_BASKET_RULES: BasketRule[] = [
  {
    id: 'bsk-1',
    antecedent: 'Inyange Fresh Milk (1L)',
    consequent: 'Kigali Brown Eggs (Tray 30)',
    supportPct: 18.4,
    confidencePct: 68.2,
    lift: 2.41,
  },
  {
    id: 'bsk-2',
    antecedent: 'Basmati Rice (5Kg)',
    consequent: 'Azam Wheat Flour (2Kg)',
    supportPct: 14.9,
    confidencePct: 61.5,
    lift: 2.12,
  },
  {
    id: 'bsk-3',
    antecedent: 'Rwanda Arabica Coffee (250g)',
    consequent: 'Inyange Fresh Milk (1L)',
    supportPct: 11.2,
    confidencePct: 57.8,
    lift: 1.94,
  },
  {
    id: 'bsk-4',
    antecedent: 'Sunlight Washing Powder (1Kg)',
    consequent: 'Colgate Herbal Toothpaste (100ml)',
    supportPct: 9.6,
    confidencePct: 49.0,
    lift: 1.67,
  },
];

export const DEMO_FORECAST_MODELS: ForecastModelMetric[] = [
  { model: 'LightGBM', mae: 14.2, rmse: 18.6, r2Score: 0.91, accuracyPct: 89, rank: 1 },
  { model: 'XGBoost', mae: 15.8, rmse: 20.1, r2Score: 0.87, accuracyPct: 84, rank: 2 },
  { model: 'Prophet', mae: 19.4, rmse: 24.3, r2Score: 0.81, accuracyPct: 78, rank: 3 },
  { model: 'Random Forest', mae: 21.0, rmse: 26.5, r2Score: 0.76, accuracyPct: 74, rank: 4 },
  { model: 'SARIMA', mae: 24.8, rmse: 29.9, r2Score: 0.69, accuracyPct: 66, rank: 5 },
  { model: 'Moving Avg Baseline', mae: 31.5, rmse: 37.2, r2Score: 0.54, accuracyPct: 55, rank: 6 },
];

export const DEMO_FORECAST_SERIES = [
  { week: 'Wk 1', lightgbm: 980, xgboost: 940, prophet: 890, baseline: 780 },
  { week: 'Wk 2', lightgbm: 1020, xgboost: 965, prophet: 910, baseline: 790 },
  { week: 'Wk 3', lightgbm: 1140, xgboost: 1080, prophet: 1010, baseline: 810 },
  { week: 'Wk 4', lightgbm: 1210, xgboost: 1150, prophet: 1060, baseline: 820 },
  { week: 'Wk 5', lightgbm: 1160, xgboost: 1110, prophet: 1030, baseline: 815 },
  { week: 'Wk 6', lightgbm: 1245, xgboost: 1185, prophet: 1090, baseline: 830 },
];

export function formatRwf(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} RWF`;
}
