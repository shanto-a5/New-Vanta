import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/Footer";
import { RunwaySection } from "@/components/runway/RunwaySection";

export default function HomePage() {
  return (
    <div className="min-h-screen desk:h-dvh desk:overflow-hidden flex flex-col bg-light-surface text-light-on-surface">
      <Nav />

      <main className="relative z-0 flex-1 min-h-0 flex flex-col">
        <RunwaySection />
      </main>

      <Footer />
    </div>
  );
}
