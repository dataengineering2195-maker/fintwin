"use client";

import { Flame, TrendingUp, Target, Clock, Wallet, PiggyBank } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FireResult } from "@/types";
import { useCurrency } from "@/lib/currency-context";

interface FireDashboardProps {
  result: FireResult;
  currentAge: number;
}

export function FireDashboard({ result, currentAge }: FireDashboardProps) {
  const { fmt } = useCurrency();

  const {
    fireNumber,
    simpleFireNumber,
    currentCorpus,
    yearsToRetire,
    projectedRetirementAge,
    progressPercent,
    monthlyExpensesAtRetirement,
    totalMonthlyInvestment,
    isAlreadyFIRE,
  } = result;

  const progressColor =
    progressPercent >= 80 ? "text-emerald-600" :
    progressPercent >= 40 ? "text-orange-500"  : "text-red-500";

  const yearsFinite = isFinite(yearsToRetire) && yearsToRetire > 0;
  const projYear    = new Date().getFullYear() + Math.ceil(yearsToRetire);

  return (
    <div className="space-y-6">

      {/* ── Hero card ── */}
      <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50">
        <CardContent className="pt-6">
          {isAlreadyFIRE ? (
            <div className="text-center py-4">
              <Flame className="h-16 w-16 text-orange-500 mx-auto mb-3" />
              <h2 className="text-3xl font-bold text-orange-600">You&apos;re already FIRE! 🎉</h2>
              <p className="text-muted-foreground mt-2 text-sm">
                Your corpus exceeds your FIRE number. You can retire today.
              </p>
            </div>
          ) : (
            <div className="text-center py-2">
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-1">
                You can retire in
              </p>
              <div className="flex items-end justify-center gap-2">
                <span className="text-6xl font-bold text-orange-500">
                  {yearsFinite ? Math.ceil(yearsToRetire) : "∞"}
                </span>
                <span className="text-2xl font-medium text-orange-400 mb-2">years</span>
              </div>

              {yearsFinite ? (
                <p className="text-sm text-muted-foreground mt-1">
                  At age <strong className="text-foreground">{projectedRetirementAge}</strong>
                  {" · "}Year <strong className="text-foreground">{projYear}</strong>
                </p>
              ) : (
                <p className="text-xs text-muted-foreground mt-2">
                  Set your Monthly Investment in the FIRE Calculator to see a realistic timeline.
                </p>
              )}
            </div>
          )}

          {/* Progress bar */}
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">FIRE Progress</span>
              <span className={`font-bold ${progressColor}`}>{progressPercent.toFixed(1)}%</span>
            </div>
            <Progress value={progressPercent} className="h-3" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{fmt(currentCorpus)} current</span>
              <span>{fmt(fireNumber)} goal</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          icon={<Target className="h-4 w-4 text-orange-500" />}
          label="FIRE Number"
          value={fmt(fireNumber)}
          sub="inflation-adjusted"
          span={2}
        />
        <StatCard
          icon={<Target className="h-4 w-4 text-orange-300" />}
          label="Simple FIRE"
          value={fmt(simpleFireNumber)}
          sub="no inflation"
          span={2}
        />
        <StatCard
          icon={<Wallet className="h-4 w-4 text-blue-500" />}
          label="Current Corpus"
          value={fmt(currentCorpus)}
          sub="total portfolio"
          span={2}
        />
        <StatCard
          icon={<PiggyBank className="h-4 w-4 text-violet-500" />}
          label="Monthly Investment"
          value={totalMonthlyInvestment > 0 ? fmt(totalMonthlyInvestment) : "Not set"}
          sub="toward FIRE"
          span={2}
        />
        <StatCard
          icon={<TrendingUp className="h-4 w-4 text-emerald-500" />}
          label="Monthly @ Retirement"
          value={fmt(monthlyExpensesAtRetirement)}
          sub="inflation-adjusted"
          span={2}
        />
        <StatCard
          icon={<Clock className="h-4 w-4 text-amber-500" />}
          label="Retire at Age"
          value={yearsFinite ? String(projectedRetirementAge) : "—"}
          sub={`from age ${currentAge}`}
          span={2}
        />
      </div>

    </div>
  );
}

function StatCard({
  icon, label, value, sub, span = 1,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  span?: number;
}) {
  return (
    <Card className={span > 1 ? `col-span-${span}` : ""}>
      <CardHeader className="pb-1 pt-4 px-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
          {icon}
          {label}
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <p className="text-xl font-bold leading-tight">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </CardContent>
    </Card>
  );
}
