import type { Metadata } from "next";
import "./globals.css";
import { DisclaimerBanner } from "@/components/layout/disclaimer-banner";
import { Header } from "@/components/layout/header";
import { CurrencyProvider } from "@/lib/currency-context";

export const metadata: Metadata = {
  title: "FinTwin – Personal FIRE Dashboard",
  description:
    "Plan your Financial Independence, Retire Early journey. Track portfolio, calculate FIRE number, and simulate decisions with AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <CurrencyProvider>
          <DisclaimerBanner />
          <Header />
          {children}
        </CurrencyProvider>
      </body>
    </html>
  );
}
