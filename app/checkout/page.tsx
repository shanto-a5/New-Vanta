import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/Footer";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your VANTA bag before checkout.",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Nav />

      <main className="relative z-0 flex-1">
        <CheckoutView />
      </main>

      <Footer />
    </div>
  );
}
