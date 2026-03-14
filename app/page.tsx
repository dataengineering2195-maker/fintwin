"use client";

import { useState, useMemo } from "react";
import { Asset, RetirementGoal } from "@/types";
import { calculateFire, calculateFireVariants } from "@/lib/fire-calculator";
import { FireDashboard } from "@/components/dashboard/fire-dashboard";
import { CorpusProjection } from "@/components/dashboard/corpus-projection";
import { PortfolioForm } from "@/components/portfolio/portfolio-form";
import { AssetTable } from "@/components/portfolio/asset-table";
import { FireCalculator } from "@/components/calculator/fire-calculator";
import { FireVariants } from "@/components/fire-variants/fire-variants";
import { Separator } from "@/components/ui/separator";

// ── Mock data — all values in INR ──
const MOCK_ASSETS: Asset[] = [
  { id: "1", name: "EPF Account",             type: "epf",         currentValue: 450000,  expectedReturnRate: 8.1 },
  { id: "2", name: "Zerodha – NIFTY 50 ETF",  type: "equity",      currentValue: 320000,  expectedReturnRate: 12  },
  { id: "3", name: "HDFC Savings + FD",        type: "cash",        currentValue: 150000,  expectedReturnRate: 6   },
  { id: "4", name: "Parag Parikh Flexi Cap",   type: "mutual_fund", currentValue: 280000,  expectedReturnRate: 11  },
];

const DEFAULT_GOAL: RetirementGoal = {
  currentAge: 28,
  targetRetirementAge: 40,
  monthlyExpenses: 60000,
  inflationRate: 6,
  safeWithdrawalRate: 4,
  sips: [
    { id: "sip1", name: "Mutual Fund SIP",  amount: 15000, returnRate: 12  },
    { id: "sip2", name: "PPF Contribution", amount: 12500, returnRate: 7.1 },
  ],
  expectedAnnualReturn: 10,
};

export default function Home() {
  const [assets, setAssets]             = useState<Asset[]>(MOCK_ASSETS);
  const [goal, setGoal]                 = useState<RetirementGoal>(DEFAULT_GOAL);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  function addAsset(asset: Asset)        { setAssets((p) => [...p, asset]); }
  function updateAsset(updated: Asset)   { setAssets((p) => p.map((a) => a.id === updated.id ? updated : a)); setEditingAsset(null); }
  function removeAsset(id: string)       { setAssets((p) => p.filter((a) => a.id !== id)); if (editingAsset?.id === id) setEditingAsset(null); }

  const fireResult   = useMemo(() => calculateFire(assets, goal),         [assets, goal]);
  const fireVariants = useMemo(() => calculateFireVariants(assets, goal), [assets, goal]);

  // Derived inputs for corpus projection
  const startCorpus     = assets.reduce((s, a) => s + a.currentValue, 0);
  const annualInvestment = goal.sips.reduce((s, sip) => s + sip.amount, 0) * 12;

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-14">

      {/* ── Section 1: Portfolio Tracker ── */}
      <section id="portfolio">
        <SectionHeader
          title="Portfolio Tracker"
          subtitle="Add your holdings — drives your FIRE progress % and the starting corpus in projections"
        />
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6">
          <PortfolioForm
            onAdd={addAsset}
            onUpdate={updateAsset}
            editingAsset={editingAsset}
            onCancelEdit={() => setEditingAsset(null)}
          />
          <AssetTable
            assets={assets}
            onRemove={removeAsset}
            onEdit={setEditingAsset}
          />
        </div>
      </section>

      <Separator />

      {/* ── Section 2: FIRE Calculator ── */}
      <section id="calculator">
        <SectionHeader
          title="FIRE Calculator"
          subtitle="Set your goals and monthly investments — all sections below update as you type"
        />
        <FireCalculator
          goal={goal}
          onChange={setGoal}
          fireNumber={fireResult.fireNumber}
          simpleFireNumber={fireResult.simpleFireNumber}
        />
      </section>

      <Separator />

      {/* ── Section 3: Retirement Corpus Tracker ── */}
      <section id="projection">
        <SectionHeader
          title="Retirement Corpus Tracker"
          subtitle="Year-by-year view using your portfolio + calculator inputs. Edit any Return % cell to model conservative rates."
        />
        <CorpusProjection
          startCorpus={startCorpus}
          startAge={goal.currentAge}
          targetRetirementAge={goal.targetRetirementAge}
          annualInvestment={annualInvestment}
          baseReturnRate={goal.expectedAnnualReturn}
          inflationRate={goal.inflationRate}
          monthlyExpenses={goal.monthlyExpenses}
        />
      </section>

      <Separator />

      {/* ── Section 4: FIRE Dashboard ── */}
      <section id="dashboard">
        <SectionHeader
          title="Your FIRE Dashboard"
          subtitle="Combines your portfolio value and calculator goals — your retirement timeline at a glance"
        />
        <FireDashboard result={fireResult} currentAge={goal.currentAge} />
      </section>

      <Separator />

      {/* ── Section 5: FIRE Spectrum ── */}
      <section id="variants">
        <SectionHeader
          title="FIRE Spectrum"
          subtitle="Five retirement styles — all calculated from your inputs, updating live"
        />
        <FireVariants variants={fireVariants} currentAge={goal.currentAge} />
      </section>

      <footer className="text-center text-xs text-muted-foreground py-6 border-t">
        <p>FinTwin · Personal FIRE Planning Tool · Not financial advice.</p>
      </footer>

    </main>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <p className="text-muted-foreground text-sm mt-1">{subtitle}</p>
    </div>
  );
}
