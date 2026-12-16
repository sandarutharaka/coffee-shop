"use client";

import Link from "next/link";
import { Edit3, Star, Trash2 } from "lucide-react";
import { ProductStatusBadge } from "@/components/admin/ui/ProductStatusBadge";
import { ProductImage } from "@/components/ui/ProductImage";
import { formatLkr } from "@/lib/format";
import type { Product } from "@/types/product";

interface ProductTableProps {
  products: Product[];
  onToggleAvailability: (product: Product) => void;
  onToggleFeatured: (product: Product) => void;
  onDeleteRequest: (product: Product) => void;
}

export function ProductTable({
  products,
  onToggleAvailability,
  onToggleFeatured,
  onDeleteRequest,
}: ProductTableProps) {
  return (
    <>
      {/* Desktop / Tablet Data Table */}
      <div className="hidden md:block overflow-hidden rounded-xl border border-[#E5DDD3] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5DDD3] bg-[#F8F6F2] text-xs font-semibold uppercase tracking-wider text-[#8B796B]">
                <th scope="col" className="py-3.5 pl-5 pr-3">
                  Image
                </th>
                <th scope="col" className="px-3 py-3.5">
                  Product Name
                </th>
                <th scope="col" className="px-3 py-3.5">
                  Category
                </th>
                <th scope="col" className="px-3 py-3.5">
                  Price
                </th>
                <th scope="col" className="px-3 py-3.5">
                  Featured
                </th>
                <th scope="col" className="px-3 py-3.5">
                  Availability
                </th>
                <th scope="col" className="py-3.5 pl-3 pr-5 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DDD3]">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="hover:bg-[#F8F6F2]/60 transition-colors"
                >
                  <td className="py-3.5 pl-5 pr-3">
                    <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-[#E5DDD3] bg-[#F8F6F2]">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        sizes="48px"
                      />
                    </div>
                  </td>

                  <td className="max-w-xs px-3 py-3.5">
                    <p className="font-semibold text-[#291C14]">
                      {product.name}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#8B796B]">
                      {product.description}
                    </p>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap text-[#291C14]">
                    {product.category}
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap font-medium text-[#291C14]">
                    {formatLkr(product.price)}
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(product)}
                      aria-pressed={product.featured}
                      title={
                        product.featured
                          ? "Remove from featured collection"
                          : "Mark as featured"
                      }
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        product.featured
                          ? "bg-[#C28B52]/15 text-[#8B5E3C] hover:bg-[#C28B52]/25"
                          : "text-[#8B796B] hover:bg-[#F8F6F2] hover:text-[#291C14]"
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          product.featured
                            ? "fill-[#C28B52] text-[#C28B52]"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                      <span>{product.featured ? "Featured" : "Standard"}</span>
                    </button>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <ProductStatusBadge isAvailable={product.isAvailable} />
                      <button
                        type="button"
                        role="switch"
                        aria-checked={product.isAvailable}
                        aria-label={`Toggle availability for ${product.name}`}
                        onClick={() => onToggleAvailability(product)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C] ${
                          product.isAvailable ? "bg-[#387747]" : "bg-[#D1C7BC]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            product.isAvailable
                              ? "translate-x-4"
                              : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </td>

                  <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        aria-label={`Edit ${product.name}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C] hover:text-[#8B5E3C] transition-colors"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:border-[#DC2626]/40 hover:bg-[#DC2626]/5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {products.map((product) => (
          <article
            key={product.id}
            className="rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-xs"
          >
            <div className="flex items-start gap-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E5DDD3] bg-[#F8F6F2]">
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  sizes="64px"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#291C14]">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#8B796B]">{product.category}</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-[#8B5E3C]">
                    {formatLkr(product.price)}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#8B796B]">
                  {product.description}
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DDD3] pt-3">
              <div className="flex items-center gap-2">
                <ProductStatusBadge isAvailable={product.isAvailable} />
                <button
                  type="button"
                  role="switch"
                  aria-checked={product.isAvailable}
                  aria-label={`Toggle availability for ${product.name}`}
                  onClick={() => onToggleAvailability(product)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    product.isAvailable ? "bg-[#387747]" : "bg-[#D1C7BC]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      product.isAvailable ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFeatured(product)}
                  aria-pressed={product.featured}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium cursor-pointer ${
                    product.featured
                      ? "bg-[#C28B52]/15 text-[#8B5E3C]"
                      : "bg-[#F8F6F2] text-[#8B796B]"
                  }`}
                >
                  <Star
                    className={`h-3 w-3 ${
                      product.featured ? "fill-[#C28B52] text-[#C28B52]" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>{product.featured ? "Featured" : "Feature"}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Link>
                <button
                  type="button"
                  onClick={() => onDeleteRequest(product)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/5 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
