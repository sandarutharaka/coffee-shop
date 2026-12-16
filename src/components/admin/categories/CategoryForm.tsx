"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Save, X } from "lucide-react";
import type { Category, CategoryInput } from "@/types/category";

interface CategoryFormProps {
  mode: "create" | "edit";
  initialCategory?: Category | null;
  existingCategories: Category[];
  isSubmitting?: boolean;
  onSubmit: (input: CategoryInput) => Promise<boolean>;
  onCancel?: () => void;
}

interface CategoryErrors {
  name?: string;
  description?: string;
}

export function CategoryForm({
  mode,
  initialCategory,
  existingCategories,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const [name, setName] = useState(initialCategory?.name ?? "");
  const [description, setDescription] = useState(
    initialCategory?.description ?? ""
  );
  const [errors, setErrors] = useState<CategoryErrors>({});

  const validate = (): boolean => {
    const nextErrors: CategoryErrors = {};
    const trimmedName = name.trim();

    if (!trimmedName) {
      nextErrors.name = "Category name is required.";
    } else if (trimmedName.length < 2) {
      nextErrors.name = "Category name must be at least 2 characters.";
    } else {
      const duplicate = existingCategories.some(
        (cat) =>
          cat.id !== initialCategory?.id &&
          cat.name.toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicate) {
        nextErrors.name = `A category named "${trimmedName}" already exists.`;
      }
    }

    if (!description.trim()) {
      nextErrors.description = "Please provide a brief description.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    const succeeded = await onSubmit({
      name: name.trim(),
      description: description.trim(),
    });

    if (succeeded && mode === "create") {
      setName("");
      setDescription("");
      setErrors({});
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#E5DDD3] pb-3.5">
        <div>
          <h2 className="text-base font-semibold text-[#291C14]">
            {mode === "create" ? "Add New Category" : "Edit Category"}
          </h2>
          <p className="mt-0.5 text-xs text-[#8B796B]">
            {mode === "create"
              ? "New categories automatically appear in public menu filters."
              : `Updating "${initialCategory?.name}" updates how it appears across assigned products.`}
          </p>
        </div>

        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel editing category"
            className="rounded-lg p-1.5 text-[#8B796B] hover:bg-[#F8F6F2] hover:text-[#291C14] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div>
        <label
          htmlFor={`category-name-${mode}`}
          className="block text-sm font-medium text-[#291C14]"
        >
          Category Name <span className="text-[#DC2626]">*</span>
        </label>
        <input
          id={`category-name-${mode}`}
          type="text"
          disabled={isSubmitting}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          placeholder="e.g., Seasonal Reserve"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={
            errors.name ? `category-name-error-${mode}` : undefined
          }
          className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/70 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
            errors.name
              ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
              : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
          }`}
        />
        {errors.name ? (
          <p
            id={`category-name-error-${mode}`}
            role="alert"
            className="mt-1.5 text-xs font-medium text-[#DC2626]"
          >
            {errors.name}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor={`category-description-${mode}`}
          className="block text-sm font-medium text-[#291C14]"
        >
          Description <span className="text-[#DC2626]">*</span>
        </label>
        <textarea
          id={`category-description-${mode}`}
          rows={3}
          disabled={isSubmitting}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            if (errors.description)
              setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          placeholder="Describe what belongs in this menu collection..."
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description
              ? `category-description-error-${mode}`
              : undefined
          }
          className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/70 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
            errors.description
              ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
              : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
          }`}
        />
        {errors.description ? (
          <p
            id={`category-description-error-${mode}`}
            role="alert"
            className="mt-1.5 text-xs font-medium text-[#DC2626]"
          >
            {errors.description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        {onCancel ? (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="rounded-lg border border-[#E5DDD3] bg-white px-4 py-2 text-sm font-medium text-[#291C14] hover:bg-[#F8F6F2] transition-colors cursor-pointer"
          >
            Cancel
          </button>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#8B5E3C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#724b2f] transition-colors cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : mode === "create" ? (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Category</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Category</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
