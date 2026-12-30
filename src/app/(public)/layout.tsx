import { Suspense } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartToastViewport } from "@/components/cart/CartToastViewport";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen flex flex-col bg-obsidian text-cream font-sans selection:bg-caramel/35 selection:text-cream">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-caramel focus:text-obsidian focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-widest"
      >
        Skip to main content
      </a>
      <Suspense fallback={<div className="h-20 bg-obsidian" />}>
        <Navbar />
      </Suspense>
      <main id="main-content" className="flex-1 w-full">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <CartToastViewport />
    </div>
  );
}
