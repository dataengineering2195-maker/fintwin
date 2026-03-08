"use client";

import { useState, useEffect } from "react";
import { PlusCircle, Save, X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Asset, AssetType, ASSET_TYPE_LABELS } from "@/types";
import { generateId } from "@/lib/utils";
import { useCurrency } from "@/lib/currency-context";

interface PortfolioFormProps {
  onAdd: (asset: Asset) => void;
  onUpdate: (asset: Asset) => void;
  editingAsset: Asset | null;
  onCancelEdit: () => void;
}

const DEFAULT_RETURNS: Record<AssetType, number> = {
  equity: 12, epf: 8.1, cash: 6, mutual_fund: 11, gold: 8, other: 7,
};

const EMPTY_FORM = {
  name: "",
  type: "equity" as AssetType,
  currentValue: "",   // what the user sees/types — in SELECTED CURRENCY
  expectedReturn: String(DEFAULT_RETURNS["equity"]),
};

export function PortfolioForm({ onAdd, onUpdate, editingAsset, onCancelEdit }: PortfolioFormProps) {
  const { symbol, currency, fromINR, toINR } = useCurrency();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const isEditing = editingAsset !== null;

  // Pre-fill form when editing — show currentValue in SELECTED currency (it's stored in INR)
  useEffect(() => {
    if (editingAsset) {
      setForm({
        name: editingAsset.name,
        type: editingAsset.type,
        currentValue: fromINR(editingAsset.currentValue).toFixed(0),
        expectedReturn: String(editingAsset.expectedReturnRate),
      });
      setError("");
    } else {
      setForm(EMPTY_FORM);
    }
  // Re-run when editingAsset changes OR when currency switches (so displayed value updates)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingAsset, currency]);

  function handleTypeChange(t: AssetType) {
    setForm((prev) => ({
      ...prev,
      type: t,
      expectedReturn: isEditing ? prev.expectedReturn : String(DEFAULT_RETURNS[t]),
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const valueInCurrency = parseFloat(form.currentValue);
    const ret = parseFloat(form.expectedReturn);

    if (!form.name.trim()) return setError("Asset name is required.");
    if (isNaN(valueInCurrency) || valueInCurrency <= 0)
      return setError(`Enter a valid value in ${symbol} ${currency}.`);
    if (isNaN(ret) || ret < 0 || ret > 50)
      return setError("Return rate must be between 0–50%.");

    // Convert the entered value from selected currency → INR for internal storage
    const currentValueINR = toINR(valueInCurrency);

    const assetData = {
      name: form.name.trim(),
      type: form.type,
      currentValue: currentValueINR,   // stored in INR
      expectedReturnRate: ret,
    };

    if (isEditing && editingAsset) {
      onUpdate({ ...editingAsset, ...assetData });
    } else {
      onAdd({ id: generateId(), ...assetData });
    }

    setForm(EMPTY_FORM);
  }

  const valuePlaceholder =
    currency === "INR"  ? "e.g. 500000" :
    currency === "USD"  ? "e.g. 6000"   :
    currency === "EUR"  ? "e.g. 5500"   :
    currency === "GBP"  ? "e.g. 4700"   : "e.g. 22000";

  return (
    <Card className={isEditing ? "border-primary border-2" : ""}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between">
          <span>{isEditing ? "Edit Asset" : "Add Asset"}</span>
          {isEditing && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onCancelEdit}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
        <CardDescription>
          {isEditing
            ? `Editing "${editingAsset?.name}" — update values below.`
            : `Add investments — enter values in ${symbol} ${currency}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Asset Type */}
          <div className="space-y-2">
            <Label>Asset Type</Label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(ASSET_TYPE_LABELS) as AssetType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTypeChange(t)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    form.type === t
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground"
                  }`}
                >
                  {ASSET_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
          </div>

          {/* Asset Name */}
          <div className="space-y-2">
            <Label htmlFor="asset-name">Asset Name</Label>
            <Input
              id="asset-name"
              placeholder={
                form.type === "epf" ? "e.g. EPF Account" :
                form.type === "equity" ? "e.g. Zerodha – NIFTY 50" :
                "e.g. HDFC Savings"
              }
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>

          {/* Value + Return */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              {/* Label shows the selected currency symbol */}
              <Label htmlFor="current-value">
                Current Value ({symbol})
              </Label>
              <Input
                id="current-value"
                type="number"
                placeholder={valuePlaceholder}
                min="0"
                step="any"
                value={form.currentValue}
                onChange={(e) => setForm((p) => ({ ...p, currentValue: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Info className="h-3 w-3 shrink-0" />
                Enter in {symbol} {currency}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="expected-return">Expected Return</Label>
              <Input
                id="expected-return"
                type="number"
                placeholder="e.g. 12"
                min="0"
                max="50"
                step="0.1"
                value={form.expectedReturn}
                onChange={(e) => setForm((p) => ({ ...p, expectedReturn: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">% per year</p>
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              {isEditing ? (
                <><Save className="mr-2 h-4 w-4" />Save Changes</>
              ) : (
                <><PlusCircle className="mr-2 h-4 w-4" />Add to Portfolio</>
              )}
            </Button>
            {isEditing && (
              <Button type="button" variant="outline" onClick={onCancelEdit}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
