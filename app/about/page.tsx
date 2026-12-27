import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/Footer";
import { BrandStory } from "@/components/editorial/BrandStory";

export const metadata: Metadata = {
  title: "About",
  description: "The VANTA edit — real pieces, real links, labelled honestly.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Nav />

      <main className="relative z-0 flex-1">
        <BrandStory />
      </main>

      <Footer />
    </div>
  );
}
