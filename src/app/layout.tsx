import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import { Providers } from "@/providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: {
    default: "Mama's Fries – Golden Crispy. Always Fresh.",
    template: "%s | Mama's Fries",
  },
  description:
    "The crispiest fries and juiciest sausages delivered to your door. Order now from Mama's Fries – Tsavo Apartments.",
  keywords: ["fries", "food delivery", "tsavo", "mama's fries", "sausages", "fast food"],
  openGraph: {
    title: "Mama's Fries – Golden Crispy. Always Fresh.",
    description:
      "The crispiest fries and juiciest sausages delivered to your door.",
    type: "website",
    locale: "en_KE",
    siteName: "Mama's Fries",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FACC15",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${outfit.variable} font-sans antialiased overflow-x-hidden`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
