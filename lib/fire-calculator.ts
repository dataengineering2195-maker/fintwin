import { Asset, RetirementGoal, FireResult, FireVariant, ProjectionRow } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Sum all SIP amounts to get total monthly investment in INR */
function totalMonthly(goal: RetirementGoal): number {
  return goal.sips.reduce((s, sip) => s + sip.amount, 0);
}

// ─────────────────────────────────────────────────────────────────────────────
// FIRE Number
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Simple FIRE number (no inflation): Monthly Expenses × 12 / SWR
 * e.g. ₹60,000 × 12 / 0.04 = ₹1.8 Cr
 *
 * NOT affected by portfolio assets — only goal inputs.
 */
export function calculateSimpleFireNumber(goal: RetirementGoal): number {
  return (goal.monthlyExpenses * 12) / (goal.safeWithdrawalRate / 100);
}

/**
 * Inflation-adjusted FIRE number.
 * Formula: (MonthlyExpenses × 12 × (1+inflation)^years) / SWR
 *
 * NOT affected by portfolio assets — only goal inputs.
 */
export function calculateFireNumber(goal: RetirementGoal): number {
  const years = goal.targetRetirementAge - goal.currentAge;
  if (years <= 0) return calculateSimpleFireNumber(goal);
  const inflationFactor = Math.pow(1 + goal.inflationRate / 100, years);
  return (goal.monthlyExpenses * 12 * inflationFactor) / (goal.safeWithdrawalRate / 100);
}

// ─────────────────────────────────────────────────────────────────────────────
// Years to FIRE — annuity formula with monthly contributions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Solves F = P(1+r)^N + M[(1+r)^N − 1]/r  for N (months), then returns years.
 *
 *   N = log[(F·r + M) / (P·r + M)] / log(1 + r)
 *
 * F = FIRE number, P = current corpus, M = monthly investment, r = monthly rate
 */
export function calculateYearsToRetire(
  currentCorpus: number,
  fireNumber: number,
  annualReturnRate: number,
  monthlyInvestment: number
): number {
  if (currentCorpus >= fireNumber) return 0;
  if (fireNumber <= 0) return 0;

  const r = annualReturnRate / 100 / 12;

  if (r <= 0) {
    if (monthlyInvestment <= 0) return Infinity;
    return (fireNumber - currentCorpus) / monthlyInvestment / 12;
  }

  if (monthlyInvestment <= 0) {
    if (currentCorpus <= 0) return Infinity;
    return Math.log(fireNumber / currentCorpus) / Math.log(1 + r) / 12;
  }

  const numerator   = fireNumber * r + monthlyInvestment;
  const denominator = currentCorpus * r + monthlyInvestment;
  if (denominator <= 0 || numerator <= 0) return Infinity;
  if (numerator < denominator) return 0;

  return Math.max(0, Math.log(numerator / denominator) / Math.log(1 + r) / 12);
}

// ─────────────────────────────────────────────────────────────────────────────
// Weighted average return from portfolio (informational)
// ─────────────────────────────────────────────────────────────────────────────

export function weightedAverageReturn(assets: Asset[]): number {
  const total = assets.reduce((s, a) => s + a.currentValue, 0);
  if (total === 0) return 0;
  return assets.reduce((s, a) => s + a.currentValue * a.expectedReturnRate, 0) / total;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main: calculateFire
// ─────────────────────────────────────────────────────────────────────────────

export function calculateFire(assets: Asset[], goal: RetirementGoal): FireResult {
  const currentCorpus         = assets.reduce((s, a) => s + a.currentValue, 0);
  const fireNumber            = calculateFireNumber(goal);
  const simpleFireNumber      = calculateSimpleFireNumber(goal);
  const totalMonthlyInvestment = totalMonthly(goal);

  const yearsToRetire = calculateYearsToRetire(
    currentCorpus, fireNumber, goal.expectedAnnualReturn, totalMonthlyInvestment
  );

  const projectedRetirementAge = Math.round(goal.currentAge + yearsToRetire);
  const progressPercent        = fireNumber > 0
    ? Math.min(100, (currentCorpus / fireNumber) * 100)
    : 0;

  const yearsUntilTarget = Math.max(0, goal.targetRetirementAge - goal.currentAge);
  const monthlyExpensesAtRetirement =
    goal.monthlyExpenses * Math.pow(1 + goal.inflationRate / 100, yearsUntilTarget);

  return {
    fireNumber,
    simpleFireNumber,
    currentCorpus,
    yearsToRetire,
    projectedRetirementAge,
    progressPercent,
    monthlyExpensesAtRetirement,
    totalMonthlyInvestment,
    isAlreadyFIRE: currentCorpus >= fireNumber,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// FIRE Variants (Lean / Barista / Regular / Fat / Coast)
// ─────────────────────────────────────────────────────────────────────────────

export function calculateFireVariants(
  assets: Asset[],
  goal: RetirementGoal
): FireVariant[] {
  const currentCorpus = assets.reduce((s, a) => s + a.currentValue, 0);
  const r             = goal.expectedAnnualReturn;
  const M             = totalMonthly(goal);
  const age           = goal.currentAge;

  function simpleTarget(monthlyExp: number) {
    return (monthlyExp * 12) / (goal.safeWithdrawalRate / 100);
  }

  function makeVariant(
    key: FireVariant["key"],
    name: string, emoji: string, tagline: string, description: string,
    target: number, accent: string, text: string
  ): FireVariant {
    const achieved        = currentCorpus >= target;
    const years           = achieved ? 0 : calculateYearsToRetire(currentCorpus, target, r, M);
    const projectedAge    = Math.round(age + years);
    const progressPercent = Math.min(100, target > 0 ? (currentCorpus / target) * 100 : 0);
    return { key, name, emoji, tagline, description, targetCorpus: target, currentCorpus, progressPercent, yearsToReach: years, projectedAge, achieved, accentColor: accent, textColor: text };
  }

  const fullFireNumber = simpleTarget(goal.monthlyExpenses);

  /**
   * Coast FIRE — corpus needed TODAY to grow to your full FIRE number
   * by your TARGET RETIREMENT AGE with zero additional contributions.
   *
   * CoastFIRE = FireNumber / (1 + annualReturn)^(targetAge − currentAge)
   *
   * Uses targetRetirementAge (not 65) — if you're FIRE by 40, coast is also to 40.
   */
  const yearsToTarget  = Math.max(0, goal.targetRetirementAge - age);
  const coastTarget    = fullFireNumber / Math.pow(1 + r / 100, yearsToTarget);
  const coastAchieved  = currentCorpus >= coastTarget;
  const coastYears     = coastAchieved ? 0 : calculateYearsToRetire(currentCorpus, coastTarget, r, M);

  return [
    makeVariant("lean",    "Lean FIRE",    "🪨", "Minimal lifestyle",   "Retire on 50% of your current expenses. Think minimalist home, no frills, deep contentment.",              simpleTarget(goal.monthlyExpenses * 0.50), "bg-slate-50",   "text-slate-700"),
    makeVariant("barista", "Barista FIRE", "☕", "Semi-retire now",     "Part-time work covers 40% of expenses. Your portfolio covers the rest — the ideal stepping stone.",         simpleTarget(goal.monthlyExpenses * 0.60), "bg-amber-50",   "text-amber-700"),
    makeVariant("regular", "Regular FIRE", "🔥", "Full retirement",     "Retire fully on your current lifestyle. The classic FIRE goal.",                                             fullFireNumber,                            "bg-orange-50",  "text-orange-700"),
    makeVariant("fat",     "Fat FIRE",     "🏖️", "Retire wealthy",      "Retire on 150% of current expenses — travel, lifestyle upgrades, zero compromises.",                       simpleTarget(goal.monthlyExpenses * 1.50), "bg-emerald-50", "text-emerald-700"),
    {
      key: "coast" as const,
      name: "Coast FIRE", emoji: "⛵", tagline: "Fund it once, forget it",
      description: `Reach this amount now and you can stop investing completely — your portfolio grows on its own to your full FIRE number by age ${goal.targetRetirementAge}.`,
      targetCorpus: coastTarget, currentCorpus,
      progressPercent: Math.min(100, coastTarget > 0 ? (currentCorpus / coastTarget) * 100 : 0),
      yearsToReach: coastYears,
      projectedAge: Math.round(age + coastYears),
      achieved: coastAchieved,
      accentColor: "bg-violet-50",
      textColor:   "text-violet-700",
    },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// Retirement Corpus Projection — year-by-year two-phase table
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Generates a row for every age from currentAge to lifeExpectancy (default 85).
 *
 * Accumulation phase (age ≤ targetRetirementAge):
 *   corpus = corpus × (1 + r) + annualInvestment
 *   Annual expenses shown for context but NOT deducted (covered by salary/income).
 *
 * Decumulation phase (age > targetRetirementAge):
 *   corpus = corpus × (1 + r) − inflation-adjusted annual expense
 *   No new investments. Corpus is floored at 0.
 */
export function generateRetirementProjection(
  assets: Asset[],
  goal: RetirementGoal,
  lifeExpectancy = 85
): ProjectionRow[] {
  let corpus = assets.reduce((s, a) => s + a.currentValue, 0);
  const annualInvestment = totalMonthly(goal) * 12;
  const r = goal.expectedAnnualReturn / 100;
  const inflation = goal.inflationRate / 100;
  const baseAnnualExpense = goal.monthlyExpenses * 12;
  const rows: ProjectionRow[] = [];

  for (let age = goal.currentAge; age <= lifeExpectancy; age++) {
    const yearsFromNow = age - goal.currentAge;
    const isRetired = age > goal.targetRetirementAge;
    const annualExpense = baseAnnualExpense * Math.pow(1 + inflation, yearsFromNow);
    const inv = isRetired ? 0 : annualInvestment;
    const annualReturn = corpus * r;
    corpus = Math.max(0, corpus + annualReturn + inv - (isRetired ? annualExpense : 0));
    rows.push({
      age,
      annualExpense,
      annualInvestment: inv,
      returnRate: goal.expectedAnnualReturn,
      annualReturn,
      yearEndCorpusBefore: !isRetired ? corpus : null,
      yearEndCorpusAfter:  isRetired  ? corpus : null,
      isRetirementBoundary: age === goal.targetRetirementAge,
      isCorpusDepleted: corpus === 0 && isRetired,
    });
  }
  return rows;
}

// ─────────────────────────────────────────────────────────────────────────────
// Corpus projection chart data (legacy — kept for compatibility)
// ─────────────────────────────────────────────────────────────────────────────

export function generateCorpusProjection(
  currentCorpus: number, annualReturnRate: number,
  monthlyInvestment: number, fireNumber: number, maxYears = 40
): { year: number; corpus: number; fireNumber: number }[] {
  const data: { year: number; corpus: number; fireNumber: number }[] = [];
  const monthlyRate = annualReturnRate / 100 / 12;
  let corpus = currentCorpus;

  for (let y = 0; y <= maxYears; y++) {
    data.push({ year: y, corpus: Math.round(corpus), fireNumber: Math.round(fireNumber) });
    if (corpus >= fireNumber * 1.05) break;
    for (let m = 0; m < 12; m++) {
      corpus = corpus * (1 + monthlyRate) + monthlyInvestment;
    }
  }
  return data;
}
