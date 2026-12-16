"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { ProductImageUpload } from "@/components/admin/products/ProductImageUpload";
import { ApiClientError, apiRequest } from "@/lib/api-client";
import {
  isApprovedLocalImagePath,
  PLACEHOLDER_PRODUCT_IMAGE,
} from "@/lib/images";
import { useMenu } from "@/providers/MenuProvider";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

interface ProductFormProps {
  mode: "create" | "edit";
  categories: Category[];
  initialProduct?: Product;
}

interface FormErrors {
  name?: string;
  description?: string;
  categoryId?: string;
  price?: string;
  image?: string;
}

export function ProductForm({
  mode,
  categories,
  initialProduct,
}: ProductFormProps) {
  const router = useRouter();
  const { showNotification } = useMenu();

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId ?? categories[0]?.id ?? ""
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedLocalAsset, setSelectedLocalAsset] = useState(
    initialProduct?.image ?? PLACEHOLDER_PRODUCT_IMAGE
  );
  const [removeRequested, setRemoveRequested] = useState(false);

  const [isAvailable, setIsAvailable] = useState(
    initialProduct?.isAvailable ?? true
  );
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Product name is required.";
    } else if (name.trim().length < 2) {
      nextErrors.name = "Product name must be at least 2 characters.";
    }

    if (!description.trim()) {
      nextErrors.description = "Description is required.";
    } else if (description.trim().length < 8) {
      nextErrors.description =
        "Please provide a short description (at least 8 characters).";
    }

    if (!categoryId || !categories.some((c) => c.id === categoryId)) {
      nextErrors.categoryId = "Please select a category.";
    }

    const parsedPrice = Number(price);
    if (!price.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = "Price must be a valid positive number in LKR.";
    }

    const hasValidCreateImage =
      Boolean(selectedFile) || isApprovedLocalImagePath(selectedLocalAsset);
    const hasValidEditImage =
      Boolean(selectedFile) ||
      removeRequested ||
      Boolean(initialProduct?.image) ||
      isApprovedLocalImagePath(selectedLocalAsset);

    if (mode === "create" && !hasValidCreateImage) {
      nextErrors.image =
        "Please upload an image file or select an approved café placeholder.";
    } else if (mode === "edit" && !hasValidEditImage) {
      nextErrors.image = "Please provide a valid product image.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());
      formData.append("categoryId", categoryId);
      formData.append("price", String(Math.round(Number(price))));
      formData.append("isAvailable", String(isAvailable));
      formData.append("featured", String(featured));

      if (selectedFile) {
        formData.append("file", selectedFile);
      } else if (mode === "edit" && removeRequested) {
        formData.append("removeImage", "true");
        formData.append("image", PLACEHOLDER_PRODUCT_IMAGE);
      } else if (isApprovedLocalImagePath(selectedLocalAsset)) {
        formData.append("image", selectedLocalAsset);
      }

      if (mode === "create") {
        const created = await apiRequest<Product>("/api/admin/products", {
          method: "POST",
          body: formData,
        });
        showNotification("Product created", {
          message: `"${created.name}" was saved to MongoDB${
            created.isAvailable
              ? " and is now available on the public menu."
              : " (currently hidden from the public menu)."
          }`,
          tone: "success",
        });
      } else if (initialProduct) {
        const updated = await apiRequest<Product>(
          `/api/admin/products/${initialProduct.id}`,
          {
            method: "PATCH",
            body: formData,
          }
        );
        showNotification("Product updated", {
          message: `"${updated.name}" has been updated in MongoDB.`,
          tone: "success",
        });
      }

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiClientError && error.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...error.fieldErrors }));
      }
      showNotification("Could not save product", {
        message:
          error instanceof Error ? error.message : "Unexpected server error.",
        tone: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Product Information */}
        <div className="lg:col-span-7 space-y-5 rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs">
          <div className="border-b border-[#E5DDD3] pb-4">
            <h2 className="text-base font-semibold text-[#291C14]">
              Product Information
            </h2>
            <p className="mt-1 text-xs text-[#8B796B]">
              Core details saved to MongoDB and displayed on your café menu.
            </p>
          </div>

          <div>
            <label
              htmlFor="product-name"
              className="block text-sm font-medium text-[#291C14]"
            >
              Product Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              disabled={isSubmitting}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g., Honey Cinnamon Cortado"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "product-name-error" : undefined}
              className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/70 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                errors.name
                  ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                  : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
              }`}
            />
            {errors.name ? (
              <p
                id="product-name-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[#DC2626]"
              >
                {errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="product-description"
              className="block text-sm font-medium text-[#291C14]"
            >
              Description <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="product-description"
              rows={4}
              disabled={isSubmitting}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                if (errors.description)
                  setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              placeholder="Describe tasting notes, preparation method, or key ingredients..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? "product-description-error" : undefined
              }
              className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/70 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                errors.description
                  ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                  : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
              }`}
            />
            {errors.description ? (
              <p
                id="product-description-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[#DC2626]"
              >
                {errors.description}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="product-category"
                className="block text-sm font-medium text-[#291C14]"
              >
                Category <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="product-category"
                disabled={isSubmitting}
                value={categoryId}
                onChange={(event) => {
                  setCategoryId(event.target.value);
                  if (errors.categoryId)
                    setErrors((prev) => ({ ...prev, categoryId: undefined }));
                }}
                aria-invalid={Boolean(errors.categoryId)}
                aria-describedby={
                  errors.categoryId ? "product-category-error" : undefined
                }
                className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                  errors.categoryId
                    ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                    : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
                }`}
              >
                <option value="" disabled>
                  Select a category
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId ? (
                <p
                  id="product-category-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#DC2626]"
                >
                  {errors.categoryId}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="product-price"
                className="block text-sm font-medium text-[#291C14]"
              >
                Price (LKR) <span className="text-[#DC2626]">*</span>
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#8B796B]">
                  LKR
                </span>
                <input
                  id="product-price"
                  type="number"
                  min={1}
                  step="10"
                  disabled={isSubmitting}
                  value={price}
                  onChange={(event) => {
                    setPrice(event.target.value);
                    if (errors.price)
                      setErrors((prev) => ({ ...prev, price: undefined }));
                  }}
                  placeholder="850"
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={
                    errors.price ? "product-price-error" : undefined
                  }
                  className={`w-full rounded-lg border bg-white py-2.5 pl-12 pr-3.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/70 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                    errors.price
                      ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                      : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
                  }`}
                />
              </div>
              {errors.price ? (
                <p
                  id="product-price-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#DC2626]"
                >
                  {errors.price}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Right Column: Product Media & Visibility Settings */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs">
            <ProductImageUpload
              mode={mode}
              currentImageUrl={initialProduct?.image ?? PLACEHOLDER_PRODUCT_IMAGE}
              currentImagePublicId={initialProduct?.imagePublicId ?? null}
              selectedFile={selectedFile}
              selectedLocalAsset={selectedLocalAsset}
              removeRequested={removeRequested}
              disabled={isSubmitting}
              isUploading={isSubmitting && Boolean(selectedFile)}
              error={errors.image}
              onSelectFile={(file) => {
                setSelectedFile(file);
                if (errors.image)
                  setErrors((prev) => ({ ...prev, image: undefined }));
              }}
              onSelectLocalAsset={(assetPath) => {
                setSelectedLocalAsset(assetPath);
                if (errors.image)
                  setErrors((prev) => ({ ...prev, image: undefined }));
              }}
              onToggleRemoveImage={(remove) => {
                setRemoveRequested(remove);
                if (errors.image)
                  setErrors((prev) => ({ ...prev, image: undefined }));
              }}
            />
          </div>

          <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <h2 className="text-base font-semibold text-[#291C14]">
              Visibility &amp; Placement
            </h2>

            <div className="flex items-start justify-between gap-4 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] p-3.5">
              <div>
                <label
                  htmlFor="toggle-available"
                  className="text-sm font-medium text-[#291C14] cursor-pointer"
                >
                  Available on Menu
                </label>
                <p className="mt-0.5 text-xs text-[#8B796B]">
                  Unavailable items stay in your admin catalog but are hidden from customers.
                </p>
              </div>
              <button
                id="toggle-available"
                type="button"
                role="switch"
                disabled={isSubmitting}
                aria-checked={isAvailable}
                onClick={() => setIsAvailable((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C] focus-visible:ring-offset-2 ${
                  isAvailable ? "bg-[#387747]" : "bg-[#D1C7BC]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    isAvailable ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-start justify-between gap-4 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] p-3.5">
              <div>
                <label
                  htmlFor="toggle-featured"
                  className="text-sm font-medium text-[#291C14] cursor-pointer"
                >
                  Featured Product
                </label>
                <p className="mt-0.5 text-xs text-[#8B796B]">
                  Highlight in the homepage Signature Collection (only shown when available).
                </p>
              </div>
              <button
                id="toggle-featured"
                type="button"
                role="switch"
                disabled={isSubmitting}
                aria-checked={featured}
                onClick={() => setFeatured((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C] focus-visible:ring-offset-2 ${
                  featured ? "bg-[#8B5E3C]" : "bg-[#D1C7BC]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    featured ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-[#E5DDD3] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/admin/products"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5DDD3] bg-white px-4 py-2.5 text-sm font-medium text-[#291C14] hover:bg-[#F8F6F2] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Cancel</span>
        </Link>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B5E3C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#724b2f] transition-colors cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>
                {selectedFile ? "Uploading image & saving..." : "Saving..."}
              </span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{mode === "create" ? "Save Product" : "Save Changes"}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
