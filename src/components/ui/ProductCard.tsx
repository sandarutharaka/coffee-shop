import { ProductImage } from "@/components/ui/ProductImage";
import { siteConfig } from "@/data/siteConfig";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  return (
    <article className="group flex flex-col bg-espresso/90 border border-subtle/80 hover:border-caramel/50 transition-all duration-500 overflow-hidden shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-obsidian">
        <ProductImage
          src={product.image}
          alt={`${product.name} — ${product.description}`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/10 to-transparent opacity-80 group-hover:opacity-65 transition-opacity duration-500"
          aria-hidden="true"
        />
        <span className="absolute top-4 left-4 px-3 py-1 bg-obsidian/80 backdrop-blur-sm border border-subtle/80 text-[10px] font-semibold uppercase tracking-[0.2em] text-latte">
          {product.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 border-t border-subtle/60 bg-gradient-to-b from-espresso to-roast/35">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-cream group-hover:text-caramel transition-colors duration-300">
              {product.name}
            </h3>
            <span className="shrink-0 text-sm font-semibold tracking-wider text-caramel">
              {siteConfig.brand.currencyCode} {product.price.toLocaleString()}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {product.description}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-subtle/40 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-latte/75">
          <span>Freshly Prepared</span>
          <span
            className="h-px w-8 bg-caramel/50 group-hover:w-12 group-hover:bg-caramel transition-all duration-300"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}
