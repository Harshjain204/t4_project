import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import SectionHeader from "@/components/SectionHeader";
import { IdeasGrid } from "@/components/TradeIdeas";
import { TRADE_IDEAS_MODE } from "@/lib/config";
import { getSiteData } from "@/lib/data";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Trade Ideas | T4 Mindset",
  description: "NQ futures trade ideas with entry, stop, target and the result of every setup.",
};

export default async function TradeIdeasPage() {
  const { settings, ideas, demo } = await getSiteData();
  return (
    <>
      {demo && (
        <div className="bg-accent px-4 py-2 text-center font-mono text-xs text-white">
          DEMO MODE: not connected to the database yet. Payouts are real; trade ideas and videos are placeholders.
        </div>
      )}
      <Navbar name={settings.name} home={false} ideasHref={TRADE_IDEAS_MODE === "page" ? "/trade-ideas" : "#ideas"} />
      <main id="ideas-page" className="section-pad min-h-[70vh] !pt-14">
        <div className="mx-auto max-w-7xl">
          <a href="/" className="mb-8 inline-block font-mono text-xs uppercase tracking-widest text-muted hover:text-accent2">
            ← Back to home
          </a>
          <SectionHeader
            eyebrow="Trade Ideas"
            title="Every trade idea"
            subtitle="My NQ setups with entry, stop and target, marked as a win or a loss once they play out."
          />
          <IdeasGrid ideas={ideas} limit={12} step={12} filters />
        </div>
        <div className="mx-auto mt-16 max-w-7xl">
          <div className="card flex flex-wrap items-center justify-between gap-6 p-6 md:p-8">
            <div>
              <p className="font-mono text-lg font-bold uppercase">Want to find setups like these yourself?</p>
              <p className="mt-1 text-muted">I teach my full process 1-on-1, from marking levels to managing the trade.</p>
            </div>
            <a href="/#mentorship" className="btn btn-primary">Apply for mentorship</a>
          </div>
        </div>
      </main>
      <Footer name={settings.name} />
    </>
  );
}
