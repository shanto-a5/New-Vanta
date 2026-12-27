import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/Footer";
import { RunwaySection } from "@/components/runway/RunwaySection";
import { Rail } from "@/components/rail/Rail";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Mobile header (below 900px).
          A sticky element only stays at the top of the screen while its parent
          scrolls. The header inside the runway viewport was limited to that
          viewport's height, which on mobile is just the content height, so
          once the page scrolled past it the header left the screen and the BAG
          button became unreachable. On mobile the header is instead a direct
          child of this full-height page container (its own sticky wrapper), so
          it stays at the top of the screen for the whole page. It is hidden
          from `desk:` up, where the original header inside the runway viewport
          is used unchanged. */}
      <div className="sticky top-0 z-30 desk:hidden" data-testid="mobile-header-slot">
        <Nav className="static" />
      </div>

      {/* Runway: exactly one viewport tall on desktop; scrolls away naturally with the page */}
      <div
        className="flex flex-col desk:h-dvh desk:min-h-0 desk:overflow-hidden"
        data-testid="runway-viewport"
      >
        {/* Desktop only: on mobile the header above renders instead. `desk:contents`
            leaves the desktop DOM and layout identical to the original. */}
        <div className="hidden desk:contents">
          <Nav />
        </div>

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
