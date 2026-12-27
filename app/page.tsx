import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/Footer";
import { RunwaySection } from "@/components/runway/RunwaySection";
import { Rail } from "@/components/rail/Rail";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Runway: exactly one viewport tall on desktop; scrolls away naturally with the page */}
      <div
        className="flex flex-col desk:h-dvh desk:min-h-0 desk:overflow-hidden"
        data-testid="runway-viewport"
      >
        <Nav />

        <main className="relative z-0 flex-1 min-h-0 flex flex-col">
          <RunwaySection />
        </main>

        <Footer showRailCue />
      </div>

      {/* The Rail: next section in normal page flow, at least one viewport tall on desktop */}
      <div id="rail" data-testid="rail-anchor">
        <Rail className="desk:min-h-dvh desk:flex desk:flex-col desk:justify-center" />
      </div>
    </div>
  );
}
