"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Edit3, RefreshCw, Tags, Trash2 } from "lucide-react";
import { CategoryForm } from "@/components/admin/categories/CategoryForm";
import { ConfirmationDialog } from "@/components/admin/ui/ConfirmationDialog";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import { ApiClientError, apiRequest } from "@/lib/api-client";
import { useMenu } from "@/providers/MenuProvider";
import type { Category, CategoryInput } from "@/types/category";

interface AdminCategory extends Category {
  productCount: number;
}

export default function AdminCategoriesPage() {
  const { showNotification } = useMenu();

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(
    null
  );
  const [categoryToDelete, setCategoryToDelete] =
    useState<AdminCategory | null>(null);
  const [blockedCategory, setBlockedCategory] = useState<{
    category: AdminCategory;
    count: number;
  } | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    apiRequest<AdminCategory[]>("/api/admin/categories")
      .then((data) => {
        if (cancelled) return;
        setCategories(data);
        setError(null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load categories."
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleCreateCategory = async (input: CategoryInput): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const created = await apiRequest<AdminCategory>("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify(input),
      });
      setCategories((prev) => [...prev, created]);
      showNotification("Category created", {
        message: `"${created.name}" is now available in product forms and public menu filters.`,
        tone: "success",
      });
      return true;
    } catch (err) {
      showNotification("Could not create category", {
        message: err instanceof Error ? err.message : "Unexpected error.",
        tone: "error",
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateCategory = async (input: CategoryInput): Promise<boolean> => {
    if (!editingCategory) return false;
    setIsSubmitting(true);
    try {
      const updated = await apiRequest<AdminCategory>(
        `/api/admin/categories/${editingCategory.id}`,
        {
          method: "PATCH",
          body: JSON.stringify(input),
        }
      );
      setCategories((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditingCategory(null);
      showNotification("Category updated", {
        message: `"${updated.name}" has been updated in MongoDB.`,
        tone: "success",
      });
      return true;
    } catch (err) {
      showNotification("Could not update category", {
        message: err instanceof Error ? err.message : "Unexpected error.",
        tone: "error",
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRequest = (category: AdminCategory) => {
    if (category.productCount > 0) {
      setBlockedCategory({ category, count: category.productCount });
      return;
    }
    setCategoryToDelete(category);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;
    const target = categoryToDelete;
    setCategoryToDelete(null);

    try {
      await apiRequest<{ id: string }>(`/api/admin/categories/${target.id}`, {
        method: "DELETE",
      });
      setCategories((prev) => prev.filter((item) => item.id !== target.id));
      if (editingCategory?.id === target.id) {
        setEditingCategory(null);
      }
      showNotification("Category deleted", {
        message: `"${target.name}" has been removed from MongoDB.`,
        tone: "success",
      });
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) {
        setBlockedCategory({ category: target, count: target.productCount || 1 });
      }
      showNotification("Cannot delete category", {
        message: err instanceof Error ? err.message : "Unexpected error.",
        tone: "warning",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#291C14] sm:text-3xl">
          Categories
        </h1>
        <p className="mt-1 text-sm text-[#8B796B]">
          Organize your coffee shop menu into collections.
        </p>
      </div>

      {blockedCategory ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-[#D97706]/35 bg-[#FFFBF2] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[#291C14]">
                Cannot delete &ldquo;{blockedCategory.category.name}&rdquo;
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#8B796B]">
                This category still has {blockedCategory.count}{" "}
                {blockedCategory.count === 1 ? "product" : "products"} assigned
                to it. Please move those products to another category first
                before deleting this collection.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/admin/products"
              className="rounded-lg bg-[#8B5E3C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#724b2f]"
            >
              Manage Products
            </Link>
            <button
              type="button"
              onClick={() => setBlockedCategory(null)}
              className="rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:bg-[#F8F6F2] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-[#DC2626]/35 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[#291C14]">
                Could not load categories
              </p>
              <p className="mt-0.5 text-xs text-[#8B796B]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-3.5 py-2 text-xs font-medium text-[#291C14] hover:bg-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Category List */}
          <div className="lg:col-span-7 space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-28 animate-pulse rounded-xl border border-[#E5DDD3] bg-white"
                  />
                ))}
              </div>
            ) : categories.length > 0 ? (
              <div className="space-y-3">
                {categories.map((category) => {
                  const isEditingThis = editingCategory?.id === category.id;

                  return (
                    <article
                      key={category.id}
                      className={`rounded-xl border bg-white p-5 shadow-xs transition-colors ${
                        isEditingThis
                          ? "border-[#8B5E3C] ring-2 ring-[#8B5E3C]/15"
                          : "border-[#E5DDD3]"
                      }`}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="text-base font-semibold text-[#291C14]">
                              {category.name}
                            </h2>
                            <span className="rounded-full bg-[#F8F6F2] border border-[#E5DDD3] px-2.5 py-0.5 text-xs font-medium text-[#8B5E3C]">
                              {category.productCount}{" "}
                              {category.productCount === 1
                                ? "product"
                                : "products"}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#8B796B]">
                            {category.description}
                          </p>
                          <p className="mt-2 text-[11px] text-[#8B796B]/80">
                            Slug: <code>{category.slug}</code>
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingCategory(category)}
                            aria-label={`Edit ${category.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C] hover:text-[#8B5E3C] transition-colors cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRequest(category)}
                            aria-label={`Delete ${category.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:border-[#DC2626]/40 hover:bg-[#DC2626]/5 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Tags}
                title="No categories yet"
                description="Create your first category or run npm run seed to import initial menu collections."
              />
            )}
          </div>

          {/* Right: Add or Edit Category Form */}
          <div className="lg:col-span-5">
            {editingCategory ? (
              <CategoryForm
                key={editingCategory.id}
                mode="edit"
                initialCategory={editingCategory}
                existingCategories={categories}
                isSubmitting={isSubmitting}
                onSubmit={handleUpdateCategory}
                onCancel={() => setEditingCategory(null)}
              />
            ) : (
              <CategoryForm
                mode="create"
                existingCategories={categories}
                isSubmitting={isSubmitting}
                onSubmit={handleCreateCategory}
              />
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(categoryToDelete)}
        title="Delete this category?"
        description={`"${categoryToDelete?.name ?? ""}" has no assigned products and will be permanently removed from MongoDB.`}
        confirmLabel="Delete Category"
        cancelLabel="Cancel"
        tone="destructive"
        onCancel={() => setCategoryToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
