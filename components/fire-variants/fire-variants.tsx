"use client";

import { CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FireVariant } from "@/types";
import { useCurrency } from "@/lib/currency-context";
import { cn } from "@/lib/utils";

interface FireVariantsProps {
  variants: FireVariant[];
  currentAge: number;
}

export function FireVariants({ variants, currentAge }: FireVariantsProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {variants.map((v) => (
          <VariantCard key={v.key} variant={v} currentAge={currentAge} />
        ))}
      </div>
      <p className="text-xs text-muted-foreground text-center pt-1">
        Lean / Barista / Regular / Fat targets use Monthly Expenses × 12 × 25 (no inflation) — easy milestones to track alongside your main FIRE goal.
      </p>
    </div>
  );
}

function VariantCard({ variant }: { variant: FireVariant; currentAge: number }) {
  const { fmt } = useCurrency();
  const { name, emoji, tagline, description, targetCorpus, progressPercent,
    yearsToReach, projectedAge, achieved, accentColor, textColor } = variant;

  const yearsText = isFinite(yearsToReach) && yearsToReach > 0
    ? `${Math.ceil(yearsToReach)}y · age ${projectedAge}`
    : null;

  // Top bar color per variant
  const barColor = {
    lean:    "bg-slate-400",
    barista: "bg-amber-400",
    regular: "bg-orange-500",
    fat:     "bg-emerald-500",
    coast:   "bg-violet-500",
  }[variant.key];

  // Ring color when achieved
  const ringColor = {
    lean:    "ring-slate-400",
    barista: "ring-amber-400",
    regular: "ring-orange-400",
    fat:     "ring-emerald-400",
    coast:   "ring-violet-400",
  }[variant.key];

  return (
    <Card className={cn(
      "relative overflow-hidden border transition-shadow hover:shadow-md",
      achieved && `ring-2 ring-offset-1 ${ringColor}`
    )}>
      {/* Colored top bar */}
      <div className={cn("h-1 w-full", barColor)} />

      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-start justify-between gap-1">
          <div>
            <span className="text-xl">{emoji}</span>
            <p className="font-semibold text-sm mt-1 leading-tight">{name}</p>
            <p className={cn("text-xs font-medium", textColor)}>{tagline}</p>
          </div>
          {achieved && <CheckCircle2 className={cn("h-5 w-5 shrink-0 mt-0.5", textColor)} />}
        </div>
      </CardHeader>

      <CardContent className="px-4 pb-4 space-y-3">
        {/* Target */}
        <div className={cn("rounded-md px-3 py-2 text-center", accentColor)}>
          <p className={cn("text-lg font-bold", textColor)}>{fmt(targetCorpus)}</p>
          <p className="text-xs text-muted-foreground">target corpus</p>
        </div>

        {/* Progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span className={cn("font-semibold", textColor)}>{progressPercent.toFixed(1)}%</span>
          </div>
          <Progress value={progressPercent} className="h-1.5" />
        </div>

        {/* Status */}
        <div className="text-xs">
          {achieved ? (
            <div className={cn("flex items-center gap-1 font-semibold", textColor)}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Already achieved!
            </div>
          ) : yearsText ? (
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {yearsText}
            </div>
          ) : (
            <div className="flex items-center gap-1 text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5 shrink-0" />
              Add monthly investment
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground leading-relaxed border-t pt-2">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
