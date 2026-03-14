"use client";

import { useState, useEffect } from "react";
import { Calculator, Info, Lock, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RetirementGoal, SIPEntry } from "@/types";
import { useCurrency } from "@/lib/currency-context";
import { generateId } from "@/lib/utils";

interface FireCalculatorProps {
  goal: RetirementGoal;
  onChange: (goal: RetirementGoal) => void;
  fireNumber: number;
  simpleFireNumber: number;
}

/** Weighted average annual return across all SIPs */
function weightedSIPReturn(sips: SIPEntry[]): number {
  const total = sips.reduce((s, sip) => s + sip.amount, 0);
  if (total === 0 || sips.length === 0) return 10;
  return sips.reduce((s, sip) => s + sip.amount * sip.returnRate, 0) / total;
}

export function FireCalculator({ goal, onChange, fireNumber, simpleFireNumber }: FireCalculatorProps) {
  const { fmt, fromINR, toINR, symbol, currency } = useCurrency();
  const [local, setLocal] = useState<RetirementGoal>(goal);

  // New SIP input state
  const [newSIPName,   setNewSIPName]   = useState("");
  const [newSIPAmount, setNewSIPAmount] = useState("");
  const [newSIPReturn, setNewSIPReturn] = useState("10");
  const [sipError,     setSIPError]     = useState("");
  const [showSIPForm,  setShowSIPForm]  = useState(false);

  useEffect(() => { setLocal(goal); }, [currency]); // eslint-disable-line react-hooks/exhaustive-deps

  function push(updated: RetirementGoal) {
    setLocal(updated);
    onChange(updated);
  }

  function updateNum(
    key: Exclude<keyof RetirementGoal, "monthlyExpenses" | "sips">,
    raw: string
  ) {
    const v = parseFloat(raw);
    if (!isNaN(v)) push({ ...local, [key]: v });
  }

  function updateExpenses(raw: string) {
    const v = parseFloat(raw);
    if (!isNaN(v)) push({ ...local, monthlyExpenses: toINR(v) });
  }

  // ── SIP helpers ──────────────────────────────────────────────────────────
  function addSIP() {
    setSIPError("");
    const amount = parseFloat(newSIPAmount);
    const ret    = parseFloat(newSIPReturn);
    if (!newSIPName.trim())           return setSIPError("Name is required.");
    if (isNaN(amount) || amount <= 0) return setSIPError(`Enter a valid amount in ${symbol}.`);
    if (isNaN(ret)    || ret < 0)     return setSIPError("Enter a valid return %.");

    const entry: SIPEntry = {
      id: generateId(),
      name: newSIPName.trim(),
      amount: toINR(amount),
      returnRate: ret,
    };
    const newSips = [...local.sips, entry];
    push({ ...local, sips: newSips, expectedAnnualReturn: weightedSIPReturn(newSips) });
    setNewSIPName("");
    setNewSIPAmount("");
    setNewSIPReturn("10");
    setShowSIPForm(false);
  }

  function removeSIP(id: string) {
    const newSips = local.sips.filter((s) => s.id !== id);
    push({ ...local, sips: newSips, expectedAnnualReturn: weightedSIPReturn(newSips) });
  }

  function updateSIPReturn(id: string, raw: string) {
    const ret = parseFloat(raw);
    if (isNaN(ret)) return;
    const newSips = local.sips.map((s) => s.id === id ? { ...s, returnRate: ret } : s);
    push({ ...local, sips: newSips, expectedAnnualReturn: weightedSIPReturn(newSips) });
  }

  const totalSIPsINR    = local.sips.reduce((s, sip) => s + sip.amount, 0);
  const blendedReturn   = weightedSIPReturn(local.sips);
  const displayExpenses = fromINR(local.monthlyExpenses).toFixed(0);
  const years           = local.targetRetirementAge - local.currentAge;
  const hasSIPs         = local.sips.length > 0;

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-orange-500" />
          FIRE Calculator
        </CardTitle>
        <CardDescription>
          All monetary values in <strong>{symbol} {currency}</strong>. Dashboard updates as you type.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-0">

          {/* ════════════════════════════════════════
              LEFT COLUMN — Goals + Result
          ════════════════════════════════════════ */}
          <div className="space-y-5">

            {/* Ages */}
            <div className="grid grid-cols-2 gap-3">
              <Field id="currentAge" label="Current Age" suffix="yrs" tip="Your age today">
                <Input id="currentAge" type="number" min={18} max={80} step={1}
                  value={local.currentAge}
                  onChange={(e) => updateNum("currentAge", e.target.value)} />
              </Field>
              <Field id="retireAge" label="Retire at Age" suffix="yrs" tip="Target retirement age">
                <Input id="retireAge" type="number" min={25} max={80} step={1}
                  value={local.targetRetirementAge}
                  onChange={(e) => updateNum("targetRetirementAge", e.target.value)} />
              </Field>
            </div>

            {/* Inflation + SWR */}
            <div className="grid grid-cols-2 gap-3">
              <Field id="inflation" label="Inflation Rate" suffix="% p.a."
                tip={currency === "INR" ? "India avg ~6%" : "~3% EU/US, ~6% India"}>
                <Input id="inflation" type="number" min={0} max={20} step={0.5}
                  value={local.inflationRate}
                  onChange={(e) => updateNum("inflationRate", e.target.value)} />
              </Field>
              <Field id="swr" label="Withdrawal Rate" suffix="%" tip="4% rule — lower for early retirement">
                <Input id="swr" type="number" min={2} max={8} step={0.5}
                  value={local.safeWithdrawalRate}
                  onChange={(e) => updateNum("safeWithdrawalRate", e.target.value)} />
              </Field>
            </div>

            {/* ── FIRE Number callout ── */}
            <div className="rounded-xl bg-orange-50 border border-orange-200 p-4 space-y-3 mt-2">
              <p className="flex items-center gap-1.5 text-xs text-orange-600 font-medium">
                <Lock className="h-3 w-3" />
                Goal-based only — unaffected by portfolio
              </p>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-xs text-orange-700 font-semibold uppercase tracking-wider">
                    FIRE Number (inflation-adjusted)
                  </p>
                  <p className="text-3xl font-bold text-orange-600 mt-0.5">{fmt(fireNumber)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-orange-400">Simple</p>
                  <p className="text-base font-semibold text-orange-400">{fmt(simpleFireNumber)}</p>
                </div>
              </div>

              <p className="text-xs text-orange-500 border-t border-orange-200 pt-2">
                = {symbol}{fromINR(local.monthlyExpenses).toFixed(0)}/mo
                × 12 × {Math.round(1 / (local.safeWithdrawalRate / 100))}
                × (1+{local.inflationRate}%)^{years}yrs
              </p>
            </div>

          </div>

          {/* ════════════════════════════════════════
              RIGHT COLUMN — Cash Flows
          ════════════════════════════════════════ */}
          <div className="space-y-5 mt-5 md:mt-0">

            {/* Monthly Expenses */}
            <Field id="expenses" label={`Monthly Expenses (${symbol})`}
              suffix={`${symbol}/mo`}
              tip="Your current monthly spending. Drives your FIRE number.">
              <Input id="expenses" type="number" min={0} step={100}
                placeholder={currency === "INR" ? "e.g. 60000" : "e.g. 2500"}
                value={displayExpenses}
                onChange={(e) => updateExpenses(e.target.value)} />
            </Field>

            {/* ── SIP Manager ── */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold text-primary">Monthly Investments</Label>
                <span className="text-xs text-muted-foreground">{symbol}/mo · % p.a.</span>
              </div>

              {/* Existing SIPs */}
              {local.sips.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2">
                  No investments added yet. Hit + to add your SIPs, PPF, NPS, etc.
                </p>
              ) : (
                <div className="rounded-md border divide-y">
                  {local.sips.map((sip) => (
                    <div key={sip.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                      <span className="font-medium truncate flex-1 mr-1">{sip.name}</span>
                      <span className="text-muted-foreground shrink-0 text-xs">
                        {fmt(sip.amount)}/mo
                      </span>
                      {/* Editable return % per SIP */}
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Input
                          type="number"
                          min={0}
                          max={50}
                          step={0.5}
                          value={sip.returnRate}
                          onChange={(e) => updateSIPReturn(sip.id, e.target.value)}
                          className="h-6 w-14 text-xs text-center px-1 border-dashed"
                          title="Expected annual return %"
                        />
                        <span className="text-xs text-muted-foreground">%</span>
                      </div>
                      <button
                        onClick={() => removeSIP(sip.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                        title="Remove">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  {/* Total + blended return */}
                  <div className="flex items-center justify-between px-3 py-2 bg-primary/5 rounded-b-md">
                    <span className="text-xs font-semibold text-primary">Total invested</span>
                    <div className="text-right">
                      <span className="text-sm font-bold text-primary">{fmt(totalSIPsINR)}/mo</span>
                      {hasSIPs && (
                        <span className="block text-xs text-muted-foreground">
                          Blended return: {blendedReturn.toFixed(1)}% p.a.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Add SIP form */}
              {showSIPForm ? (
                <div className="rounded-md border border-primary/30 bg-primary/5 p-3 space-y-2">
                  <div className="grid grid-cols-[1fr_auto_auto] gap-2">
                    <Input
                      placeholder="e.g. Zerodha MF SIP"
                      value={newSIPName}
                      onChange={(e) => setNewSIPName(e.target.value)}
                      className="h-8 text-sm"
                      autoFocus
                    />
                    <Input
                      type="number"
                      placeholder={currency === "INR" ? "Amount" : "500"}
                      value={newSIPAmount}
                      onChange={(e) => setNewSIPAmount(e.target.value)}
                      className="h-8 text-sm w-24"
                      title={`Amount in ${symbol}`}
                    />
                    <div className="flex items-center gap-0.5">
                      <Input
                        type="number"
                        placeholder="10"
                        value={newSIPReturn}
                        onChange={(e) => setNewSIPReturn(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addSIP()}
                        className="h-8 text-sm w-16"
                        title="Expected annual return %"
                      />
                      <span className="text-xs text-muted-foreground shrink-0">%</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Info className="h-3 w-3 shrink-0" />
                    <span>Name · Amount ({symbol}) · Annual Return %</span>
                  </div>
                  {sipError && <p className="text-xs text-destructive">{sipError}</p>}
                  <div className="flex gap-2">
                    <Button size="sm" className="h-7 text-xs flex-1" onClick={addSIP}>
                      Add Investment
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs"
                      onClick={() => { setShowSIPForm(false); setSIPError(""); }}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowSIPForm(true)}
                  className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-medium transition-colors py-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add investment / SIP
                </button>
              )}

              {/* Manual return when no SIPs */}
              {!hasSIPs && (
                <Field id="return" label="Expected Annual Return" suffix="% p.a."
                  tip="7–8% balanced portfolio · 10–12% equity-heavy" highlight>
                  <Input id="return" type="number" min={1} max={30} step={0.5}
                    value={local.expectedAnnualReturn}
                    onChange={(e) => updateNum("expectedAnnualReturn", e.target.value)} />
                </Field>
              )}

              <p className="text-xs text-muted-foreground flex items-start gap-1">
                <Info className="h-3 w-3 shrink-0 mt-0.5" />
                {hasSIPs
                  ? "Return % per investment auto-computes the blended rate used in all projections."
                  : "Add SIPs above to set per-investment return rates automatically."}
              </p>
            </div>

          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Reusable field wrapper ────────────────────────────────────────────────────
function Field({
  id, label, suffix, tip, highlight, children,
}: {
  id: string;
  label: string;
  suffix: string;
  tip: string;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={highlight
      ? "rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-1.5"
      : "space-y-1.5"}>
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className={highlight ? "text-primary font-semibold text-sm" : "text-sm"}>
          {label}
        </Label>
        <span className="text-xs text-muted-foreground">{suffix}</span>
      </div>
      {children}
      <p className="text-xs text-muted-foreground flex items-start gap-1">
        <Info className="h-3 w-3 shrink-0 mt-0.5" />
        {tip}
      </p>
    </div>
  );
}
