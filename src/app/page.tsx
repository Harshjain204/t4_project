import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import MentorshipForm from "@/components/MentorshipForm";
import Navbar from "@/components/Navbar";
import PayoutGallery from "@/components/PayoutGallery";
import Socials from "@/components/Socials";
import TickerTape from "@/components/TickerTape";
import TradeIdeas from "@/components/TradeIdeas";
import VideoSection from "@/components/VideoSection";
import { TRADE_IDEAS_MODE } from "@/lib/config";
import { getSiteData } from "@/lib/data";

// Re-fetch content at most every 30s so admin changes go live quickly.
export const revalidate = 30;

export default async function Home() {
  const { settings, payouts, videos, ideas, demo } = await getSiteData();
  const mode = TRADE_IDEAS_MODE;

  return (
    <>
      {demo && (
        <div className="bg-accent px-4 py-2 text-center font-mono text-xs text-white">
          DEMO MODE: not connected to the database yet. Payouts are real; trade ideas and videos are placeholders.
        </div>
      )}
      <Navbar name={settings.name} ideasHref={mode === "page" ? "/trade-ideas" : "#ideas"} />
      <main>
        <Hero settings={settings} />
        <TickerTape payouts={payouts} />
        <PayoutGallery payouts={payouts} />
        {mode === "section" && <TradeIdeas ideas={ideas} limit={6} />}
        {mode === "both" && <TradeIdeas ideas={ideas} limit={3} viewAllHref="/trade-ideas" />}
        <VideoSection videos={videos} youtube={settings.socials.youtube} />
        <Socials socials={settings.socials} />
        <MentorshipForm />
      </main>
      <Footer name={settings.name} />
    </>
  );
}
