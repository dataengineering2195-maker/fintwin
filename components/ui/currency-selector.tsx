"use client";

import { Globe } from "lucide-react";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue, SelectSeparator, SelectLabel, SelectGroup,
} from "@/components/ui/select";
import { useCurrency } from "@/lib/currency-context";
import { CURRENCY_LIST, type CurrencyCode } from "@/lib/currency";

export function CurrencySelector() {
  const { currency, setCurrency } = useCurrency();

  return (
    <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}>
      <SelectTrigger
        className="h-9 w-auto gap-1.5 border-input bg-background pl-2.5 pr-2 text-sm font-medium focus:ring-primary"
        aria-label="Select display currency"
      >
        <Globe className="h-3.5 w-3.5 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>

      <SelectContent align="end" className="w-64">
        <SelectGroup>
          <SelectLabel className="text-xs text-muted-foreground uppercase tracking-wider pl-2">
            Display Currency
          </SelectLabel>
          {CURRENCY_LIST.map((c) => (
            <SelectItem key={c.code} value={c.code}>
              <span className="flex items-center gap-2">
                <span className="w-5 text-center font-semibold text-base">{c.symbol}</span>
                <span>{c.label}</span>
              </span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
