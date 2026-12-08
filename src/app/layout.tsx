import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Effects from "@/components/Effects";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans-family", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-family", display: "swap", weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "T4 Mindset | NQ Futures Trader",
  description: "Funded Nasdaq-100 futures day trader. Verified prop firm payouts, free trading videos and 1-on-1 mentorship.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="antialiased">
        <div className="backdrop" aria-hidden />
        {children}
        <Effects />
      </body>
    </html>
  );
}
