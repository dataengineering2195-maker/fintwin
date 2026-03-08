"use client";

import { useState } from "react";
import { ProjectionRow } from "@/types";
import { useCurrency } from "@/lib/currency-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";

interface CorpusProjectionProps {
  rows: ProjectionRow[];
  targetRetirementAge: number;
}

export function CorpusProjection({ rows, targetRetirementAge }: CorpusProjectionProps) {
  const [expanded, setExpanded] = useState(false);
  const { fmt } = useCurrency();

  const depleted = rows.find((r) => r.isCorpusDepleted);
  const retirementRow = rows.find((r) => r.isRetirementBoundary);
  const retirementCorpus = retirementRow?.yearEndCorpusBefore ?? 0;

  const accumulationRows = rows.filter((r) => r.yearEndCorpusBefore !== null);
  const decumulationRows = rows.filter((r) => r.yearEndCorpusAfter !== null);

  // Cut off table after first depletion — no need to show repeating zero rows
  const firstDepletedIdx = rows.findIndex((r) => r.isCorpusDepleted);
  const displayRows = firstDepletedIdx === -1 ? rows : rows.slice(0, firstDepletedIdx + 1);

  // How many years the corpus lasts in decumulation
  const corpusDurationYears = depleted
    ? depleted.age - targetRetirementAge
    : decumulationRows.length;

  const finalDisplayRow = displayRows[displayRows.length - 1];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              Year-by-Year Corpus Projection
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              How your portfolio grows before retirement and how long it lasts after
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
                  Age 85 balance: {fmt(finalDisplayRow.yearEndCorpusAfter ?? 0)}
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
        {/* Toggle button */}
        <div className="px-6 pb-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpanded((v) => !v)}
            className="w-full text-muted-foreground hover:text-foreground"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-2" />
                Hide detailed table ({displayRows.length} rows)
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-2" />
                Show detailed table ({displayRows.length} rows)
              </>
            )}
          </Button>
        </div>

        {expanded && (
          <div className="overflow-x-auto">
            <div className="max-h-[520px] overflow-y-auto">
              <table className="w-full text-xs border-collapse min-w-[700px]">
                <thead className="sticky top-0 z-10 bg-background border-b">
                  <tr>
                    <th className="text-left font-semibold text-muted-foreground px-4 py-2 w-14">Age</th>
                    <th className="text-right font-semibold text-muted-foreground px-3 py-2">
                      Annual Expense
                      <span className="block text-[10px] font-normal opacity-50">not deducted pre-retirement</span>
                    </th>
                    <th className="text-right font-semibold text-muted-foreground px-3 py-2">
                      Annual Investment
                    </th>
                    <th className="text-right font-semibold text-muted-foreground px-3 py-2">
                      Return on Corpus
                    </th>
                    <th className="text-right font-semibold text-emerald-700 px-3 py-2">
                      Corpus (Pre-Retirement)
                    </th>
                    <th className="text-right font-semibold text-orange-700 px-3 py-2">
                      Corpus (Post-Retirement)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {displayRows.map((row) => (
                    <ProjectionTableRow key={row.age} row={row} fmt={fmt} targetRetirementAge={targetRetirementAge} />
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-muted-foreground px-6 pt-3 pb-1">
              Annual Expense is inflation-adjusted each year. During accumulation, expenses are covered by your
              salary — only post-retirement withdrawals reduce the corpus. Returns are compounded annually.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ProjectionTableRow({
  row,
  fmt,
  targetRetirementAge,
}: {
  row: ProjectionRow;
  fmt: (n: number) => string;
  targetRetirementAge: number;
}) {
  const isRetired = row.yearEndCorpusAfter !== null;

  if (row.isRetirementBoundary) {
    return (
      <>
        <tr className="bg-emerald-50/80 hover:bg-emerald-50">
          <td className="px-4 py-2 font-semibold text-emerald-700">{row.age}</td>
          <td className="px-3 py-2 text-right text-muted-foreground">{fmt(row.annualExpense)}</td>
          <td className="px-3 py-2 text-right text-emerald-700">{fmt(row.annualInvestment)}</td>
          <td className="px-3 py-2 text-right text-emerald-700">{fmt(row.annualReturn)}</td>
          <td className="px-3 py-2 text-right font-semibold text-emerald-700">
            {row.yearEndCorpusBefore !== null ? fmt(row.yearEndCorpusBefore) : "—"}
          </td>
          <td className="px-3 py-2 text-right text-muted-foreground">—</td>
        </tr>
        {/* Retirement boundary separator */}
        <tr>
          <td colSpan={6} className="px-4 py-2 bg-gradient-to-r from-orange-100 to-orange-50 border-y border-orange-200">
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
          <td className="px-3 py-2 text-right text-red-400">{fmt(0)}</td>
          <td className="px-3 py-2 text-right text-muted-foreground">—</td>
          <td className="px-3 py-2 text-right font-semibold text-red-700">{fmt(0)} ⚠️</td>
        </tr>
        <tr>
          <td colSpan={6} className="px-4 py-3 bg-red-50 border-y border-red-200">
            <span className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
              <AlertTriangle className="h-3 w-3 shrink-0" />
              Corpus depleted at age {row.age} — to fix this, increase monthly investments or reduce retirement expenses
            </span>
          </td>
        </tr>
      </>
    );
  }

  // Amber caution zone: corpus covers fewer than 3 years of current annual expenses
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

  const corpusAfterColor = isLowCorpus ? "text-amber-600" : "text-orange-700";

  return (
    <tr className={rowBg}>
      <td className={`px-4 py-1.5 font-medium ${isRetired ? (isLowCorpus ? "text-amber-700" : "text-orange-700") : "text-emerald-700"}`}>
        {row.age}
        {isLowCorpus && <span className="ml-1 text-amber-500 text-[10px]">⚠</span>}
      </td>
      <td className="px-3 py-1.5 text-right text-muted-foreground">{fmt(row.annualExpense)}</td>
      <td className={`px-3 py-1.5 text-right ${isRetired ? "text-muted-foreground" : "text-foreground"}`}>
        {isRetired ? "—" : fmt(row.annualInvestment)}
      </td>
      <td className={`px-3 py-1.5 text-right ${isRetired ? (isLowCorpus ? "text-amber-500" : "text-orange-600") : "text-emerald-600"}`}>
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
          <span className={`font-medium ${corpusAfterColor}`}>
            {fmt(row.yearEndCorpusAfter)}
          </span>
        ) : (
          <span className="text-muted-foreground/40">—</span>
        )}
      </td>
    </tr>
  );
}
