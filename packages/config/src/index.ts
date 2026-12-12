export const DEFAULT_CURRENCY = 'RWF' as const;
export const DEFAULT_LOCALE = 'en-RW' as const;

export function formatRwf(amount: number): string {
  return new Intl.NumberFormat(DEFAULT_LOCALE, {
    style: 'currency',
    currency: DEFAULT_CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount);
}
