import "./globals.css";
import { Syne, Bodoni_Moda, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/lib/cart";
import { getAllProducts } from "@/lib/products";

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-bodoni-moda",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata = {
  title: {
    default: "VANTA",
    template: "%s | VANTA",
  },
  description:
    "VANTA — an eleven-look runway edit styled from 29 real pieces sourced from independent retailers.",
  keywords: ["fashion", "runway", "streetwear", "editorial", "premium"],
  authors: [{ name: "VANTA" }],
  robots: { index: true, follow: true },
  openGraph: {
    title: "VANTA",
    description:
      "VANTA — an eleven-look runway edit styled from 29 real pieces sourced from independent retailers.",
    url: "https://vanta.shopping",
    siteName: "VANTA",
    locale: "en_US",
    type: "website",
  },
};

const products = getAllProducts();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${syne.variable} ${bodoniModa.variable} ${plusJakartaSans.variable} antialiased`}
    >
      <head />
      <body className="min-h-screen bg-light-surface text-light-on-surface">
        <CartProvider products={products}>{children}</CartProvider>
      </body>
    </html>
  );
}