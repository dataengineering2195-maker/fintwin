import { AlertTriangle } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <div className="w-full bg-amber-50 border-b border-amber-200 px-4 py-2">
      <div className="max-w-6xl mx-auto flex items-center gap-2 text-amber-800 text-xs sm:text-sm">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
        <span>
          <strong>Not financial advice.</strong> FinTwin is a personal planning
          tool for educational purposes only. Always consult a qualified financial
          advisor before making investment decisions.
        </span>
      </div>
    </div>
  );
}
