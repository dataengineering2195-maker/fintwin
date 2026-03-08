"use client";

import { Pencil, Trash2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Asset, ASSET_TYPE_LABELS, ASSET_TYPE_COLORS } from "@/types";
import { useCurrency } from "@/lib/currency-context";

interface AssetTableProps {
  assets: Asset[];
  onRemove: (id: string) => void;
  onEdit: (asset: Asset) => void;
}

export function AssetTable({ assets, onRemove, onEdit }: AssetTableProps) {
  const { fmt } = useCurrency();

  if (assets.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <TrendingUp className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No assets yet. Add your first investment above.</p>
        </CardContent>
      </Card>
    );
  }

  const total = assets.reduce((s, a) => s + a.currentValue, 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Holdings</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y">
          {assets.map((asset) => {
            const pct = total > 0 ? (asset.currentValue / total) * 100 : 0;
            return (
              <div
                key={asset.id}
                className="flex items-center gap-3 px-6 py-4 hover:bg-muted/30 transition-colors"
              >
                {/* Color dot */}
                <div
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: ASSET_TYPE_COLORS[asset.type] }}
                />

                {/* Name + type */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{asset.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {ASSET_TYPE_LABELS[asset.type]}
                  </p>
                </div>

                {/* Return badge */}
                <Badge variant="secondary" className="text-xs shrink-0">
                  {asset.expectedReturnRate}% p.a.
                </Badge>

                {/* Value */}
                <div className="text-right shrink-0">
                  <p className="font-semibold text-sm">{fmt(asset.currentValue)}</p>
                  <p className="text-xs text-muted-foreground">{pct.toFixed(1)}%</p>
                </div>

                {/* Edit */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-primary shrink-0"
                  onClick={() => onEdit(asset)}
                  title="Edit asset"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>

                {/* Delete */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                  onClick={() => onRemove(asset.id)}
                  title="Delete asset"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>

        {/* Total row */}
        <div className="flex items-center justify-between px-6 py-4 bg-muted/40 rounded-b-lg border-t">
          <span className="font-semibold text-sm">Total Portfolio</span>
          <span className="font-bold text-base">{fmt(total)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
