import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import MentorshipForm from "@/components/MentorshipForm";
import Navbar from "@/components/Navbar";
import PayoutGallery from "@/components/PayoutGallery";
import Socials from "@/components/Socials";
import StatsDashboard from "@/components/StatsDashboard";
import TickerTape from "@/components/TickerTape";
import VideoSection from "@/components/VideoSection";
import { getSiteData } from "@/lib/data";
import { computeStats } from "@/lib/stats";

// Re-fetch content at most every 30s so admin changes go live quickly.
export const revalidate = 30;

export default async function Home() {
  const { settings, payouts, videos, demo } = await getSiteData();
  const stats = computeStats(payouts);

  return (
    <>
      {demo && (
        <div className="bg-accent px-4 py-2 text-center font-mono text-xs text-white">
          DEMO MODE: placeholder data. Connect Supabase (see README) to show real payouts.
        </div>
      )}
      <Navbar name={settings.name} />
      <main>
        <Hero settings={settings} stats={stats} />
        <TickerTape payouts={payouts} />
        <StatsDashboard stats={stats} settings={settings} />
        <PayoutGallery payouts={payouts} />
        <VideoSection videos={videos} youtube={settings.socials.youtube} />
        <Socials socials={settings.socials} />
        <MentorshipForm />
      </main>
      <Footer name={settings.name} />
    </>
  );
}
