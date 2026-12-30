import type { Metadata } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { siteConfig } from "@/data/siteConfig";
import { CartProvider } from "@/providers/CartProvider";
import { MenuProvider } from "@/providers/MenuProvider";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.brand.name} | ${siteConfig.brand.tagline}`,
    template: `%s | ${siteConfig.brand.name}`,
  },
  description: siteConfig.brand.shortDescription,
  openGraph: {
    title: `${siteConfig.brand.name} | ${siteConfig.brand.tagline}`,
    description: siteConfig.brand.shortDescription,
    type: "website",
    siteName: siteConfig.brand.name,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <SessionProvider>
          <MenuProvider>
            <CartProvider>{children}</CartProvider>
          </MenuProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
