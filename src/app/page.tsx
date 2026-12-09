import type { Metadata } from "next";
import { HeroSection } from "@/components/home/HeroSection";
import { BrandIntroduction } from "@/components/home/BrandIntroduction";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { BrandValues } from "@/components/home/BrandValues";
import { CoffeeProcess } from "@/components/home/CoffeeProcess";
import { CafeExperience } from "@/components/home/CafeExperience";
import { FinalCTA } from "@/components/home/FinalCTA";
import { siteConfig } from "@/data/siteConfig";

export const metadata: Metadata = {
  title: `${siteConfig.brand.name} | Artisanal Roastery & Espresso Bar`,
  description:
    "Beyond the Ordinary Brew. Explore Ember & Bean's signature espresso, small-batch roasted coffee, and serene café atmosphere.",
  openGraph: {
    title: `${siteConfig.brand.name} | Beyond the Ordinary Brew`,
    description:
      "Exceptional beans. Timeless craftsmanship. Discover coffee in its purest form.",
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BrandIntroduction />
      <FeaturedProducts />
      <BrandValues />
      <CoffeeProcess />
      <CafeExperience />
      <FinalCTA />
    </>
  );
}
