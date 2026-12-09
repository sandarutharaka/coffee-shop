export interface NavLink {
  label: string;
  href: string;
}

export interface BusinessHoursEntry {
  days: string;
  hours: string;
}

export interface HeroStoryStage {
  id: string;
  startProgress: number;
  endProgress: number;
  eyebrow: string;
  heading: string;
  description: string;
}

/**
 * Central configuration for Ember & Bean.
 * Update brand identity, business contact details, social links,
 * and configurable asset paths here without touching UI components.
 */
export const siteConfig = {
  brand: {
    name: "Ember & Bean",
    tagline: "Artisanal Roastery & Espresso Bar",
    shortDescription:
      "Small-batch roasted coffee, quiet craftsmanship, and warm spaces designed for unhurried moments.",
    currencyCode: "LKR",
    copyrightYear: new Date().getFullYear(),
  },
  navigation: [
    { label: "Home", href: "/" },
    { label: "Menu", href: "/menu" },
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
  ] satisfies NavLink[],
  contact: {
    email: "hello@emberandbean.example",
    phone: "+94 11 234 5678",
    addressLine1: "42 Barnes Place, Cinnamon Gardens",
    addressLine2: "Colombo 07, Sri Lanka",
    hours: [
      { days: "Monday – Friday", hours: "7:00 AM – 9:30 PM" },
      { days: "Saturday – Sunday", hours: "7:30 AM – 10:30 PM" },
    ] satisfies BusinessHoursEntry[],
  },
  social: {
    instagram: "https://instagram.com/emberandbean.example",
    facebook: "https://facebook.com/emberandbean.example",
  },
  heroAnimation: {
    basePath: "/assets/hero-coffee-animation",
    filePrefix: "ezgif-frame-",
    fileExtension: "jpg",
    padLength: 3,
    totalFrames: 149,
    width: 1920,
    height: 1080,
    initialHeading: "Beyond the Ordinary Brew.",
    initialSubheading:
      "Exceptional beans. Timeless craftsmanship. Discover coffee in its purest form.",
    primaryCta: { label: "Explore Our Menu", href: "/menu" },
    secondaryCta: { label: "Our Story", href: "/about" },
    scrollIndicator: "Scroll to Discover",
    stages: [
      {
        id: "stage-1",
        startProgress: 0,
        endProgress: 0.3,
        eyebrow: "THE PERFECT CUP",
        heading: "Beyond the Ordinary Brew.",
        description:
          "A rich experience crafted from exceptional ingredients.",
      },
      {
        id: "stage-2",
        startProgress: 0.3,
        endProgress: 0.65,
        eyebrow: "THE ART OF COFFEE",
        heading: "Every Layer Matters.",
        description:
          "From rich espresso to silky milk, every detail creates the perfect balance.",
      },
      {
        id: "stage-3",
        startProgress: 0.65,
        endProgress: 1,
        eyebrow: "PURE CRAFTSMANSHIP",
        heading: "Great Coffee. No Compromise.",
        description:
          "Carefully selected beans, thoughtfully crafted into every cup.",
      },
    ] satisfies HeroStoryStage[],
  },
  images: {
    brandIntroduction: "/assets/images/mocha.jpg",
    processSelection: "/assets/images/process-beans.jpg",
    processRoasting: "/assets/images/espresso.jpg",
    processBrewing: "/assets/images/process-brewing.jpg",
    cafeExperience: "/assets/images/cafe-interior-wide.jpg",
    aboutHero: "/assets/images/about-hero.jpg",
    aboutStory: "/assets/images/philosophy-pour.jpg",
    menuHero: "/assets/images/product-latte.jpg",
  },
} as const;
