export type CurrencyCode = "INR" | "USD" | "EUR";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  /** How many INR = 1 unit of this currency (used to convert FROM INR) */
  inrPerUnit: number;
  locale: string;
}

/**
 * Fixed exchange rates (INR base).
 * Phase 2 will fetch live rates from an API.
 */
export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: "INR", symbol: "₹", label: "INR ₹ (Indian Rupee)", inrPerUnit: 1,  locale: "en-IN" },
  USD: { code: "USD", symbol: "$", label: "USD $ (US Dollar)",    inrPerUnit: 83, locale: "en-US" },
  EUR: { code: "EUR", symbol: "€", label: "EUR € (Euro)",         inrPerUnit: 90, locale: "de-DE" },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

/**
 * Convert an INR amount to the target currency.
 * e.g. convertFromINR(90000, "USD") → 90000 / 83 ≈ 1084
 */
export function convertFromINR(amountINR: number, toCurrency: CurrencyCode): number {
  return amountINR / CURRENCIES[toCurrency].inrPerUnit;
}

/**
 * Convert a value in the given currency BACK to INR (the internal base).
 * e.g. convertToINR(2500, "EUR") → 2500 × 90 = 225,000
 *
 * This is called whenever the user enters a value in the UI — we store INR internally.
 */
export function convertToINR(amountInCurrency: number, fromCurrency: CurrencyCode): number {
  return amountInCurrency * CURRENCIES[fromCurrency].inrPerUnit;
}

/**
 * Format a value (already in the target currency) as a compact string.
 * e.g. $1.2M, ₹1.2 Cr, €45K
 */
export function formatCurrencyCompact(valueInCurrency: number, code: CurrencyCode): string {
  const { symbol } = CURRENCIES[code];

  if (code === "INR") {
    // Indian numbering system
    if (valueInCurrency >= 1_00_00_000) return `${symbol}${(valueInCurrency / 1_00_00_000).toFixed(2)} Cr`;
    if (valueInCurrency >= 1_00_000)    return `${symbol}${(valueInCurrency / 1_00_000).toFixed(1)} L`;
    if (valueInCurrency >= 1_000)       return `${symbol}${(valueInCurrency / 1_000).toFixed(1)} K`;
    return `${symbol}${valueInCurrency.toFixed(0)}`;
  }

  // International numbering
  if (Math.abs(valueInCurrency) >= 1_000_000) return `${symbol}${(valueInCurrency / 1_000_000).toFixed(2)}M`;
  if (Math.abs(valueInCurrency) >= 1_000)     return `${symbol}${(valueInCurrency / 1_000).toFixed(1)}K`;
  return `${symbol}${valueInCurrency.toFixed(0)}`;
}

/**
 * Convert from INR and format compact — the most-used helper in the UI.
 */
export function displayAmount(amountINR: number, code: CurrencyCode): string {
  return formatCurrencyCompact(convertFromINR(amountINR, code), code);
}

export const DEFAULT_CURRENCY: CurrencyCode = "INR";
export const CURRENCY_STORAGE_KEY = "fintwin_currency";
