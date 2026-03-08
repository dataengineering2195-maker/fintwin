"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  type CurrencyCode,
  type CurrencyConfig,
  CURRENCIES,
  DEFAULT_CURRENCY,
  CURRENCY_STORAGE_KEY,
  displayAmount,
  convertFromINR,
  convertToINR,
} from "./currency";

interface CurrencyContextValue {
  currency: CurrencyCode;
  config: CurrencyConfig;
  setCurrency: (code: CurrencyCode) => void;
  /** Format an INR amount for display in selected currency */
  fmt: (amountINR: number) => string;
  /** Convert an INR amount to the selected currency (raw number, unformatted) */
  fromINR: (amountINR: number) => number;
  /** Convert a value in the selected currency back to INR for storage */
  toINR: (amountInCurrency: number) => number;
  /** Symbol only, e.g. ₹ / $ / € */
  symbol: string;
  /** Label, e.g. "INR ₹" / "EUR €" */
  label: string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(DEFAULT_CURRENCY);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      if (saved && CURRENCIES[saved]) setCurrencyState(saved);
    } catch { /* SSR guard */ }
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try { localStorage.setItem(CURRENCY_STORAGE_KEY, code); } catch {}
  }, []);

  const config = CURRENCIES[currency];

  const fmt    = useCallback((n: number) => displayAmount(n, currency), [currency]);
  const fromINR = useCallback((n: number) => convertFromINR(n, currency), [currency]);
  const toINR   = useCallback((n: number) => convertToINR(n, currency),   [currency]);

  return (
    <CurrencyContext.Provider value={{
      currency, config, setCurrency,
      fmt, fromINR, toINR,
      symbol: config.symbol,
      label: config.label,
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    // Safe defaults for SSR / components rendered outside provider
    return {
      currency: DEFAULT_CURRENCY,
      config:   CURRENCIES[DEFAULT_CURRENCY],
      setCurrency: () => {},
      fmt:    (n) => displayAmount(n, DEFAULT_CURRENCY),
      fromINR:(n) => convertFromINR(n, DEFAULT_CURRENCY),
      toINR:  (n) => convertToINR(n, DEFAULT_CURRENCY),
      symbol: CURRENCIES[DEFAULT_CURRENCY].symbol,
      label:  CURRENCIES[DEFAULT_CURRENCY].label,
    };
  }
  return ctx;
}
