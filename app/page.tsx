import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/Footer";
import { RunwaySection } from "@/components/runway/RunwaySection";
import { Rail } from "@/components/rail/Rail";
import { BrandStory } from "@/components/editorial/BrandStory";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-vantage-light text-vantage-dark">
      <Nav />

      <main className="relative z-0">
        <RunwaySection />

        <Rail />

        <BrandStory />
      </main>

      <Footer />
    </div>
  );
}