import type { Metadata } from "next";
import { Exo_2, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans-family", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-family", display: "swap" });
const brand = Exo_2({ subsets: ["latin"], variable: "--font-brand-family", display: "swap", weight: ["600", "800", "900"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "T4 Mindset | NQ Futures Trader",
  description: "Funded Nasdaq-100 futures day trader. Verified prop firm payouts, free trading videos and 1-on-1 mentorship.",
};

// Sets the saved theme before first paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=(t==='terminal'||t==='mindset')?t:'mindset'}catch(e){document.documentElement.dataset.theme='mindset'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="mindset" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${brand.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <div className="backdrop" aria-hidden />
        {children}
      </body>
    </html>
  );
}
