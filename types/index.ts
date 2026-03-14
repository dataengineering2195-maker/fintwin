export type AssetType = "equity" | "epf" | "cash" | "mutual_fund" | "gold" | "other";

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  currentValue: number;       // stored in INR
  expectedReturnRate: number; // annual %, e.g. 12
}

/** A single systematic investment / SIP entry */
export interface SIPEntry {
  id: string;
  name: string;       // e.g. "Zerodha MF SIP", "PPF", "NPS"
  amount: number;     // INR per month
  returnRate: number; // expected annual return %, e.g. 12
}

export interface RetirementGoal {
  currentAge: number;
  targetRetirementAge: number;
  monthlyExpenses: number;      // INR — current monthly spending
  inflationRate: number;        // annual %, e.g. 6
  safeWithdrawalRate: number;   // %, e.g. 4
  /** Systematic investments — sum of all SIP amounts = total monthly investment */
  sips: SIPEntry[];
  /** Expected annual portfolio return % — drives the FIRE timeline */
  expectedAnnualReturn: number;
}

export interface FireResult {
  fireNumber: number;                   // INR — inflation-adjusted target corpus
  simpleFireNumber: number;             // INR — Monthly × 12 × 25
  currentCorpus: number;                // INR — total portfolio value
  yearsToRetire: number;
  projectedRetirementAge: number;
  progressPercent: number;              // 0–100
  monthlyExpensesAtRetirement: number;  // INR — inflation-adjusted
  totalMonthlyInvestment: number;       // INR — sum of all SIPs
  isAlreadyFIRE: boolean;
}

export type FireVariantKey = "lean" | "barista" | "regular" | "fat" | "coast";

export interface FireVariant {
  key: FireVariantKey;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  targetCorpus: number;
  currentCorpus: number;
  progressPercent: number;
  yearsToReach: number;
  projectedAge: number;
  achieved: boolean;
  accentColor: string;
  textColor: string;
}

export interface ProjectionRow {
  age: number;
  annualExpense: number;              // INR, inflation-adjusted
  annualInvestment: number;           // INR, 0 after retirement
  returnRate: number;                 // effective annual return % used this year
  annualReturn: number;               // INR, corpus × return% that year
  yearEndCorpusBefore: number | null; // null during decumulation phase
  yearEndCorpusAfter:  number | null; // null during accumulation phase
  isRetirementBoundary: boolean;      // true on the last accumulation row
  isCorpusDepleted: boolean;          // true if corpus hit 0 this year
}

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  equity: "Equity / Stocks",
  epf: "EPF / PF",
  cash: "Cash / FD / Savings",
  mutual_fund: "Mutual Fund",
  gold: "Gold",
  other: "Other",
};

export const ASSET_TYPE_COLORS: Record<AssetType, string> = {
  equity: "#f97316",
  epf: "#3b82f6",
  cash: "#10b981",
  mutual_fund: "#8b5cf6",
  gold: "#eab308",
  other: "#6b7280",
};
