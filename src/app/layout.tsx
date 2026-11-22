import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans-family", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-family", display: "swap" });
const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif-family", display: "swap", weight: ["500", "700", "800"] });

export const metadata: Metadata = {
  title: "NQ Futures Trader — Payouts, Free Education & Mentorship",
  description: "Funded Nasdaq-100 futures day trader. Verified prop firm payouts, free trading videos and 1-on-1 mentorship.",
};

// Sets the saved theme before first paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=(t==='luxury'||t==='terminal')?t:'terminal'}catch(e){document.documentElement.dataset.theme='terminal'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="terminal" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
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
