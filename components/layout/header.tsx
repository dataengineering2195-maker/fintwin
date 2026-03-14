import { Flame } from "lucide-react";
import { CurrencySelector } from "@/components/ui/currency-selector";

export function Header() {
  return (
    <header className="w-full border-b bg-white sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <Flame className="h-6 w-6 text-orange-500" />
          <span className="font-bold text-xl tracking-tight">
            Fin<span className="text-orange-500">Twin</span>
          </span>
        </div>

        <nav className="hidden sm:flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#portfolio"   className="hover:text-foreground transition-colors">Portfolio</a>
                  <a href="#calculator" className="hover:text-foreground transition-colors">Calculator</a>
                  <a href="#projection" className="hover:text-foreground transition-colors">Projection</a>
                  <a href="#dashboard"  className="hover:text-foreground transition-colors">Dashboard</a>
                  <a href="#variants"   className="hover:text-foreground transition-colors">FIRE Spectrum</a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <CurrencySelector />
        </div>
      </div>
    </header>
  );
}
