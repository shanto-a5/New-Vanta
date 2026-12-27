import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/Footer";
import { Rail } from "@/components/rail/Rail";

export const metadata: Metadata = {
  title: "The Rail",
  description: "Explore all 29 pieces from the VANTA AW26 edit on the rail.",
};

export default function RailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Nav />

      <main className="relative z-0 flex-1">
        <Rail />
      </main>

      <Footer />
    </div>
  );
}
