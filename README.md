# Ember & Bean — Artisanal Coffee Shop Showcase

A modern, dark-luxury coffee shop showcase built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **GSAP + ScrollTrigger**, and **HTML Canvas**.

---

## 1. Getting Started

### Prerequisites

- Node.js 20+
- npm (included with Node.js)

### Installation & Development Commands

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Run ESLint
npm run lint

# Type-check TypeScript
npx tsc --noEmit

# Build for production
npm run build

# Start production server
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 2. Project Structure

```text
public/
  assets/
    hero-coffee-animation/   # 149 sequential JPEG frames (ezgif-frame-001.jpg .. 149.jpg)
    images/                  # Product, process, and café photography
src/
  app/
    layout.tsx               # Shared root layout, Google Fonts, Navbar, Footer
    globals.css              # Design tokens and Tailwind CSS v4 @theme configuration
    icon.svg                 # Brand favicon
    page.tsx                 # Home page (/)
    menu/page.tsx            # Menu showcase & filtering (/menu)
    about/page.tsx           # Brand story & philosophy (/about)
    contact/page.tsx         # Contact information & enquiry form (/contact)
  components/
    layout/                  # Navbar.tsx, Footer.tsx
    home/                    # CoffeeScrollAnimation.tsx, HeroSection.tsx, editorial sections
    menu/                    # MenuCatalog.tsx (client filter + search state)
    contact/                 # ContactForm.tsx (client validation, ready for /api/contact)
    ui/                      # Reusable Button.tsx, ProductCard.tsx, SectionHeading.tsx, RevealOnScroll.tsx
  data/
    siteConfig.ts            # Brand name, contact details, hours, hero config, image paths
    products.ts              # Typed static coffee, tea, and pastry product catalog
  types/
    product.ts               # Product and ProductCategory TypeScript interfaces
```

---

## 3. Architecture & Teaching Notes

### How Next.js App Router Routing Works

Every folder inside `src/app/` containing a `page.tsx` file becomes a URL route:

- `src/app/page.tsx` → `/`
- `src/app/menu/page.tsx` → `/menu`
- `src/app/about/page.tsx` → `/about`
- `src/app/contact/page.tsx` → `/contact`

`src/app/layout.tsx` wraps all routes so the `Navbar`, `Footer`, fonts (`Playfair Display` and `Manrope`), and base metadata stay consistent across every page. Pages are **Server Components** by default; `"use client"` is added only to interactive leaf components (`Navbar`, `CoffeeScrollAnimation`, `MenuCatalog`, `ContactForm`, `RevealOnScroll`).

### Reusable Components & Data Separation

- Brand details, business hours, and image paths live in `src/data/siteConfig.ts` so updating the café name or address only requires editing one file.
- Product items live in `src/data/products.ts` and follow the `Product` interface in `src/types/product.ts`.
- Presentation components such as `ProductCard`, `Button`, and `SectionHeading` receive data as props instead of hardcoding content.

### How the Scroll-Controlled Hero Animation Works

1. `CoffeeScrollAnimation.tsx` reads the 149-frame JPEG sequence (`1920×1080`) configured in `siteConfig.heroAnimation`.
2. Frame `001` loads at high priority alongside a static `<img>` fallback so first paint is immediate. Remaining frames preload progressively in small concurrent batches (keyframes first, then intermediate frames) to keep slow connections smooth.
3. **GSAP ScrollTrigger** pins the hero container (`~300vh` total scroll range on desktop, shorter on mobile) and maps scroll progress (`0` → `1`) directly to frame index `0` → `148`. Scrolling down advances the exploded-view composition; scrolling up reverses it.
4. Drawing happens on an HTML `<canvas>` via `requestAnimationFrame`, capped at `devicePixelRatio <= 2`, preserving the `16:9` aspect ratio without stretching or cropping.
5. Users with `prefers-reduced-motion: reduce` receive a static composition without scroll pinning.

### Hero Animation Asset Instructions

- Frames must reside under `public/assets/hero-coffee-animation/` named `ezgif-frame-001.jpg` through `ezgif-frame-149.jpg`.
- If you replace the sequence with a different frame count, filename prefix, or resolution, update `siteConfig.heroAnimation` in `src/data/siteConfig.ts`.

### Responsive Design Approach

- Mobile (`375px`–`767px`) stacks the `16:9` coffee canvas above the hero storytelling copy so the cup and floating layers stay fully visible without overlapping text.
- Tablet and desktop (`768px`–`1920px+`) position editorial copy in the left negative space while shifting the centered coffee frame subtly right on wide displays.

### Future Backend Integration

This phase is frontend-only. To connect a backend later:

- **Products (`GET /api/products`)**: Fetch products in `src/app/menu/page.tsx` (and featured items in `FeaturedProducts.tsx`) from your database/API and pass them into `<MenuCatalog initialProducts={...} />`.
- **Contact Form (`POST /api/contact`)**: Add a Next.js Route Handler at `src/app/api/contact/route.ts` using **Nodemailer** and **Gmail SMTP**, then replace the simulated delay inside `ContactForm.tsx`'s `handleSubmit` with `fetch("/api/contact", { method: "POST", ... })`.
