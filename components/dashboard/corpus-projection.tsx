"use client";

import { useState, useMemo } from "react";
import { ProjectionRow } from "@/types";
import { useCurrency } from "@/lib/currency-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronDown, ChevronUp, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";

// ── Props ─────────────────────────────────────────────────────────────────────
interface CorpusProjectionProps {
  startCorpus: number;        // total portfolio value in INR
  startAge: number;           // current age
  targetRetirementAge: number;
  annualInvestment: number;   // total SIPs × 12, INR
  baseReturnRate: number;     // expectedAnnualReturn (%)
  inflationRate: number;
  monthlyExpenses: number;    // INR
}

// ── Internal row recompute ────────────────────────────────────────────────────
function computeRows(
  startCorpus: number,
  startAge: number,
  targetRetirementAge: number,
  annualInvestment: number,
  inflationRate: number,
  monthlyExpenses: number,
  returnOverrides: Record<number, number>,
  baseReturnRate: number,
  lifeExpectancy = 85,
): ProjectionRow[] {
  let corpus = startCorpus;
  const baseAnnualExpense = monthlyExpenses * 12;
  const rows: ProjectionRow[] = [];
  let hitZero = false;

  for (let age = startAge; age <= lifeExpectancy; age++) {
    if (hitZero) break;
    const yearsFromNow = age - startAge;
    const isRetired    = age > targetRetirementAge;
    const annualExpense = baseAnnualExpense * Math.pow(1 + inflationRate / 100, yearsFromNow);
    const inv           = isRetired ? 0 : annualInvestment;
    const effectiveRate = returnOverrides[age] ?? baseReturnRate;
    const annualReturn  = corpus * (effectiveRate / 100);

    corpus = Math.max(0, corpus + annualReturn + inv - (isRetired ? annualExpense : 0));

    const isCorpusDepleted = corpus === 0 && isRetired;
    if (isCorpusDepleted) hitZero = true;

    rows.push({
      age,
      annualExpense,
      annualInvestment: inv,
      returnRate: effectiveRate,
      annualReturn,
      yearEndCorpusBefore: !isRetired ? corpus : null,
      yearEndCorpusAfter:  isRetired  ? corpus : null,
      isRetirementBoundary: age === targetRetirementAge,
      isCorpusDepleted,
    });
  }
  return rows;
}

// ── Component ─────────────────────────────────────────────────────────────────
export function CorpusProjection({
  startCorpus,
  startAge,
  targetRetirementAge,
  annualInvestment,
  baseReturnRate,
  inflationRate,
  monthlyExpenses,
}: CorpusProjectionProps) {
  const [expanded, setExpanded] = useState(false);
  const { fmt } = useCurrency();

  // Per-age return % overrides — user can edit any cell in the table
  const [returnOverrides, setReturnOverrides] = useState<Record<number, number>>({});

  const rows = useMemo(
    () =>
      computeRows(
        startCorpus,
        startAge,
        targetRetirementAge,
        annualInvestment,
        inflationRate,
        monthlyExpenses,
        returnOverrides,
        baseReturnRate,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      startCorpus, startAge, targetRetirementAge, annualInvestment,
      baseReturnRate, inflationRate, monthlyExpenses,
      // serialise overrides so useMemo detects changes
      JSON.stringify(returnOverrides),
    ],
  );

  function setOverride(age: number, value: string) {
    const v = parseFloat(value);
    if (isNaN(v)) return;
    setReturnOverrides((prev) => ({ ...prev, [age]: v }));
  }

  const depleted       = rows.find((r) => r.isCorpusDepleted);
  const retirementRow  = rows.find((r) => r.isRetirementBoundary);
  const retirementCorpus = retirementRow?.yearEndCorpusBefore ?? 0;

  const accumulationRows = rows.filter((r) => r.yearEndCorpusBefore !== null);
  const decumulationRows = rows.filter((r) => r.yearEndCorpusAfter  !== null);

  const corpusDurationYears = depleted
    ? depleted.age - targetRetirementAge
    : decumulationRows.length;

  const finalRow = rows[rows.length - 1];
  const hasOverrides = Object.keys(returnOverrides).length > 0;

  return (
    <Card className="overflow-hidden" id="projection">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              Year-by-Year Corpus Projection
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              How your portfolio grows before retirement and how long it lasts after.{" "}
              <span className="text-primary/80 font-medium">
                Click any &ldquo;Return %&rdquo; cell to edit that year&apos;s rate.
              </span>
            </p>
          </div>

          {/* Summary badges */}
          <div className="flex flex-wrap gap-2 shrink-0">
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">
              <TrendingUp className="h-3 w-3 mr-1" />
              Corpus at {targetRetirementAge}: {fmt(retirementCorpus)}
            </Badge>
            {depleted ? (
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Depletes at age {depleted.age} · lasts {corpusDurationYears} yrs
              </Badge>
            ) : (
              <>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  Lasts {corpusDurationYears} yrs post-retirement
                </Badge>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                  Age 85 balance: {fmt(finalRow?.yearEndCorpusAfter ?? 0)}
                </Badge>
              </>
            )}
          </div>
        </div>

        {/* Phase summary cards */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div className="rounded-lg bg-emerald-50 border border-emerald-100 px-4 py-3">
            <p className="text-xs font-medium text-emerald-600 mb-1">Accumulation Phase</p>
            <p className="text-sm font-semibold text-emerald-800">
              {accumulationRows.length} years &middot; until age {targetRetirementAge}
            </p>
            <p className="text-xs text-emerald-600 mt-0.5">Investing + compounding</p>
          </div>
          <div className="rounded-lg bg-orange-50 border border-orange-100 px-4 py-3">
            <p className="text-xs font-medium text-orange-600 mb-1">Decumulation Phase</p>
            <p className="text-sm font-semibold text-orange-800">
              {decumulationRows.length} years &middot; age {targetRetirementAge + 1} to 85
            </p>
            <p className="text-xs text-orange-600 mt-0.5">Living off the corpus</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-0 pt-0">
        {/* Toggle + reset */}
        <div className="px-6 pb-3 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpanded((v) => !v)}
            className="flex-1 text-muted-foreground hover:text-foreground"
          >
            {expanded ? (
              <><ChevronUp className="h-4 w-4 mr-2" />Hide detailed table ({rows.length} rows)</>
            ) : (
              <><ChevronDown className="h-4 w-4 mr-2" />Show detailed table ({rows.length} rows)</>
            )}
          </Button>
          {hasOverrides && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReturnOverrides({})}
              className="text-xs text-muted-foreground"
            >
              Reset rates
            </Button>
          )}
        </div>

        {expanded && (
          <div className="overflow-x-auto">
            <div className="max-h-[520px] overflow-y-auto">
              <table className="w-full text-xs border-collapse min-w-[760px]">
                <thead className="sticky top-0 z-10 bg-background border-b">
                  <tr>
                    <th className="text-left font-semibold text-muted-foreground px-4 py-2 w-12">Age</th>
                    <th className="text-right font-semibold text-muted-foreground px-3 py-2">
                      Annual Expense
                      <span className="block text-[10px] font-normal opacity-50">not deducted pre-retirement</span>
                    </th>
                    <th className="text-right font-semibold text-muted-foreground px-3 py-2">Annual Investment</th>
                    <th className="text-center font-semibold text-primary px-3 py-2 w-24">
                      Return %
                      <span className="block text-[10px] font-normal text-muted-foreground">editable</span>
                    </th>
                    <th className="text-right font-semibold text-muted-foreground px-3 py-2">Return (₹)</th>
                    <th className="text-right font-semibold text-emerald-700 px-3 py-2">Corpus (Pre-Ret.)</th>
                    <th className="text-right font-semibold text-orange-700 px-3 py-2">Corpus (Post-Ret.)</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <ProjectionTableRow
                      key={row.age}
                      row={row}
                      fmt={fmt}
                      targetRetirementAge={targetRetirementAge}
                      overrideValue={returnOverrides[row.age] ?? null}
                      isOverridden={row.age in returnOverrides}
                      onReturnChange={(v) => setOverride(row.age, v)}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-muted-foreground px-6 pt-3 pb-1">
              Annual Expense is inflation-adjusted each year. During accumulation, expenses are covered by your
              salary — only post-retirement withdrawals reduce the corpus. Edit any &ldquo;Return %&rdquo; cell
              to model a conservative rate (e.g. lower % after age 50 for FDs). Returns are compounded annually.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Table row ─────────────────────────────────────────────────────────────────
function ProjectionTableRow({
  row,
  fmt,
  targetRetirementAge,
  overrideValue,
  isOverridden,
  onReturnChange,
}: {
  row: ProjectionRow;
  fmt: (n: number) => string;
  targetRetirementAge: number;
  overrideValue: number | null;
  isOverridden: boolean;
  onReturnChange: (v: string) => void;
}) {
  const isRetired = row.yearEndCorpusAfter !== null;

  const ReturnInput = (
    <div className="flex items-center justify-center gap-0.5">
      <Input
        type="number"
        min={0}
        max={50}
        step={0.5}
        defaultValue={row.returnRate}
        key={`${row.age}-${isOverridden ? "ov" : "base"}`}
        onBlur={(e) => onReturnChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className={`h-6 w-14 text-center text-xs px-1 border-dashed ${
          isOverridden ? "border-primary text-primary font-semibold" : "text-muted-foreground"
        }`}
        title="Edit return % for this year"
      />
      <span className="text-[10px] text-muted-foreground">%</span>
    </div>
  );

  if (row.isRetirementBoundary) {
    return (
      <>
        <tr className="bg-emerald-50/80 hover:bg-emerald-50">
          <td className="px-4 py-2 font-semibold text-emerald-700">{row.age}</td>
          <td className="px-3 py-2 text-right text-muted-foreground">{fmt(row.annualExpense)}</td>
          <td className="px-3 py-2 text-right text-emerald-700">{fmt(row.annualInvestment)}</td>
          <td className="px-3 py-2">{ReturnInput}</td>
          <td className="px-3 py-2 text-right text-emerald-700">{fmt(row.annualReturn)}</td>
          <td className="px-3 py-2 text-right font-semibold text-emerald-700">
            {row.yearEndCorpusBefore !== null ? fmt(row.yearEndCorpusBefore) : "—"}
          </td>
          <td className="px-3 py-2 text-right text-muted-foreground">—</td>
        </tr>
        <tr>
          <td colSpan={7} className="px-4 py-2 bg-gradient-to-r from-orange-100 to-orange-50 border-y border-orange-200">
            <span className="text-xs font-semibold text-orange-700 flex items-center gap-1.5">
              <TrendingDown className="h-3 w-3" />
              Retired at age {targetRetirementAge} — withdrawals begin from corpus
            </span>
          </td>
        </tr>
      </>
    );
  }

  if (row.isCorpusDepleted) {
    return (
      <>
        <tr className="bg-red-50 hover:bg-red-100">
          <td className="px-4 py-2 font-semibold text-red-700">{row.age}</td>
          <td className="px-3 py-2 text-right text-red-500">{fmt(row.annualExpense)}</td>
          <td className="px-3 py-2 text-right text-muted-foreground">—</td>
          <td className="px-3 py-2">{ReturnInput}</td>
          <td className="px-3 py-2 text-right text-red-400">{fmt(0)}</td>
          <td className="px-3 py-2 text-right text-muted-foreground">—</td>
          <td className="px-3 py-2 text-right font-semibold text-red-700">{fmt(0)} ⚠️</td>
        </tr>
        <tr>
          <td colSpan={7} className="px-4 py-3 bg-red-50 border-y border-red-200">
            <span className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
              <AlertTriangle className="h-3 w-3 shrink-0" />
              Corpus depleted at age {row.age} — increase monthly investments or reduce retirement expenses
            </span>
          </td>
        </tr>
      </>
    );
  }

  const isLowCorpus =
    isRetired &&
    row.yearEndCorpusAfter !== null &&
    row.yearEndCorpusAfter > 0 &&
    row.yearEndCorpusAfter < row.annualExpense * 3;

  const rowBg = isRetired
    ? isLowCorpus
      ? "bg-amber-50/40 hover:bg-amber-50/70 border-b border-amber-100"
      : "hover:bg-orange-50/60 border-b border-orange-50"
    : "hover:bg-emerald-50/40 border-b border-emerald-50/50";

  return (
    <tr className={rowBg}>
      <td className={`px-4 py-1.5 font-medium ${
        isRetired ? (isLowCorpus ? "text-amber-700" : "text-orange-700") : "text-emerald-700"
      }`}>
        {row.age}
        {isLowCorpus && <span className="ml-1 text-amber-500 text-[10px]">⚠</span>}
      </td>
      <td className="px-3 py-1.5 text-right text-muted-foreground">{fmt(row.annualExpense)}</td>
      <td className={`px-3 py-1.5 text-right ${isRetired ? "text-muted-foreground" : "text-foreground"}`}>
        {isRetired ? "—" : fmt(row.annualInvestment)}
      </td>
      <td className="px-3 py-1.5">{ReturnInput}</td>
      <td className={`px-3 py-1.5 text-right ${
        isRetired
          ? isLowCorpus ? "text-amber-500" : "text-orange-600"
          : "text-emerald-600"
      }`}>
        {fmt(row.annualReturn)}
      </td>
      <td className="px-3 py-1.5 text-right">
        {row.yearEndCorpusBefore !== null ? (
          <span className="text-emerald-700 font-medium">{fmt(row.yearEndCorpusBefore)}</span>
        ) : (
          <span className="text-muted-foreground/40">—</span>
        )}
      </td>
      <td className="px-3 py-1.5 text-right">
        {row.yearEndCorpusAfter !== null ? (
          <span className={`font-medium ${isLowCorpus ? "text-amber-600" : "text-orange-700"}`}>
            {fmt(row.yearEndCorpusAfter)}
          </span>
        ) : (
          <span className="text-muted-foreground/40">—</span>
        )}
      </td>
    </tr>
  );
}
