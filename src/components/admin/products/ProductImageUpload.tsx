"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  ImagePlus,
  LoaderCircle,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { ProductImage } from "@/components/ui/ProductImage";
import {
  APPROVED_LOCAL_IMAGES,
  PLACEHOLDER_PRODUCT_IMAGE,
} from "@/lib/images";

const MAX_BYTES = 3 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface ProductImageUploadProps {
  mode: "create" | "edit";
  currentImageUrl: string;
  currentImagePublicId?: string | null;
  selectedFile: File | null;
  selectedLocalAsset: string;
  removeRequested: boolean;
  disabled?: boolean;
  isUploading?: boolean;
  error?: string;
  onSelectFile: (file: File | null) => void;
  onSelectLocalAsset: (assetPath: string) => void;
  onToggleRemoveImage: (remove: boolean) => void;
}

export function ProductImageUpload({
  mode,
  currentImageUrl,
  currentImagePublicId,
  selectedFile,
  selectedLocalAsset,
  removeRequested,
  disabled = false,
  isUploading = false,
  error,
  onSelectFile,
  onSelectLocalAsset,
  onToggleRemoveImage,
}: ProductImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  // Revoke temporary browser object URLs when replaced or unmounted
  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  const validateAndAcceptFile = (file: File | undefined) => {
    if (!file || disabled) return;

    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      setClientError(
        "Unsupported file format. Please choose a JPEG, PNG, or WebP image."
      );
      return;
    }

    if (file.size === 0) {
      setClientError("The selected file is empty.");
      return;
    }

    if (file.size > MAX_BYTES) {
      setClientError(
        `File size (${formatFileSize(file.size)}) exceeds the 3 MB limit.`
      );
      return;
    }

    setClientError(null);
    setConfirmRemoveOpen(false);
    const nextUrl = URL.createObjectURL(file);
    setObjectUrl(nextUrl);
    onToggleRemoveImage(false);
    onSelectFile(file);
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    validateAndAcceptFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    validateAndAcceptFile(file);
  };

  const handleClearFile = () => {
    setClientError(null);
    setObjectUrl(null);
    onSelectFile(null);
  };

  const handlePickLocalAsset = (src: string) => {
    if (disabled) return;
    setClientError(null);
    setConfirmRemoveOpen(false);
    setObjectUrl(null);
    onSelectFile(null);
    onToggleRemoveImage(false);
    onSelectLocalAsset(src);
  };

  const handleConfirmRemove = () => {
    setConfirmRemoveOpen(false);
    setClientError(null);
    setObjectUrl(null);
    onSelectFile(null);
    if (mode === "edit") {
      onToggleRemoveImage(true);
      onSelectLocalAsset(PLACEHOLDER_PRODUCT_IMAGE);
    } else {
      onSelectLocalAsset("");
    }
  };

  const displayError = clientError ?? error;
  const activePreviewUrl =
    selectedFile && objectUrl
      ? objectUrl
      : removeRequested
      ? PLACEHOLDER_PRODUCT_IMAGE
      : selectedLocalAsset || currentImageUrl;

  const isShowingCloudinary =
    !selectedFile &&
    !removeRequested &&
    selectedLocalAsset === currentImageUrl &&
    Boolean(currentImagePublicId);

  return (
    <div className="space-y-4">
      {/* Label + Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#291C14]">
          Product Image <span className="text-[#DC2626]">*</span>
        </span>

        {selectedFile ? (
          <button
            type="button"
            disabled={disabled}
            onClick={handleClearFile}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {mode === "edit" ? "Cancel replacement" : "Remove selected"}
            </span>
          </button>
        ) : activePreviewUrl && !removeRequested ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (mode === "edit" && currentImagePublicId) {
                setConfirmRemoveOpen(true);
              } else {
                handleConfirmRemove();
              }
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove image</span>
          </button>
        ) : null}
      </div>

      {/* Inline Confirmation for Removing an Existing Cloudinary Image */}
      {confirmRemoveOpen ? (
        <div
          role="alertdialog"
          aria-label="Confirm image removal"
          className="rounded-lg border border-[#D97706]/40 bg-[#FFFBF2] p-3.5 text-xs space-y-2.5"
        >
          <p className="font-semibold text-[#291C14]">
            Remove current Cloudinary image?
          </p>
          <p className="text-[#8B796B] leading-relaxed">
            Saving will switch this product to the default coffee placeholder image and remove the unreferenced Cloudinary image.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmRemove}
              className="rounded-md bg-[#DC2626] px-3 py-1.5 font-semibold text-white hover:bg-[#b91c1c] cursor-pointer"
            >
              Confirm Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmRemoveOpen(false)}
              className="rounded-md border border-[#E5DDD3] bg-white px-3 py-1.5 font-medium text-[#291C14] hover:bg-[#F8F6F2] cursor-pointer"
            >
              Keep Image
            </button>
          </div>
        </div>
      ) : null}

      {/* Image Preview Box */}
      <div
        className={`relative overflow-hidden rounded-xl border ${
          displayError ? "border-[#DC2626]" : "border-[#E5DDD3]"
        } bg-[#F8F6F2]`}
      >
        {selectedFile && objectUrl ? (
          <div className="relative aspect-[16/10] w-full bg-[#21150F]/5">
            {/* Local blob preview for an un-uploaded File */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={objectUrl}
              alt={`Preview of ${selectedFile.name}`}
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-md bg-[#21150F]/85 px-2.5 py-1 text-[11px] font-medium text-[#F5EBE0]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#C28B52]" aria-hidden="true" />
              <span>Ready to upload on save</span>
            </div>
          </div>
        ) : activePreviewUrl ? (
          <div className="relative aspect-[16/10] w-full bg-[#21150F]/5">
            <ProductImage
              src={activePreviewUrl}
              alt="Current product preview"
              sizes="(max-width: 1024px) 100vw, 420px"
            />
            <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-md bg-[#21150F]/85 px-2.5 py-1 text-[11px] font-medium text-[#F5EBE0]">
              <ImageIcon className="h-3.5 w-3.5 text-[#C28B52]" aria-hidden="true" />
              <span>
                {removeRequested
                  ? "Default placeholder (will replace on save)"
                  : isShowingCloudinary
                  ? "Cloudinary CDN image"
                  : "Local café asset"}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex aspect-[16/10] flex-col items-center justify-center px-4 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5DDD3] bg-white text-[#8B5E3C]">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#291C14]">
              No image selected
            </p>
            <p className="mt-1 text-xs text-[#8B796B]">
              Upload a photo below or select a built-in café placeholder.
            </p>
          </div>
        )}

        {/* Indeterminate Uploading Overlay */}
        {isUploading ? (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#21150F]/65 text-white backdrop-blur-[1px]"
          >
            <LoaderCircle className="h-6 w-6 animate-spin text-[#C28B52]" aria-hidden="true" />
            <span className="text-xs font-medium">
              Uploading image to Cloudinary...
            </span>
          </div>
        ) : null}
      </div>

      {/* Selected File Info Strip */}
      {selectedFile ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-3.5 py-2 text-xs">
          <div className="min-w-0">
            <p className="truncate font-medium text-[#291C14]">
              {selectedFile.name}
            </p>
            <p className="text-[#8B796B]">
              {formatFileSize(selectedFile.size)} &middot; Uploads automatically when you save
            </p>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="shrink-0 font-semibold text-[#8B5E3C] hover:underline cursor-pointer disabled:opacity-50"
          >
            Change
          </button>
        </div>
      ) : null}

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
          isDragging
            ? "border-[#8B5E3C] bg-[#8B5E3C]/5"
            : "border-[#E5DDD3] bg-[#F8F6F2]/70"
        } ${disabled ? "opacity-60 pointer-events-none" : ""}`}
      >
        <UploadCloud
          className="mx-auto h-7 w-7 text-[#8B5E3C]"
          aria-hidden="true"
        />
        <p className="mt-2 text-xs font-medium text-[#291C14]">
          Drag and drop a product photo here
        </p>
        <p className="mt-0.5 text-[11px] text-[#8B796B]">
          Supported formats: JPEG, PNG, WebP &middot; Max 3 MB
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <input
            ref={fileInputRef}
            id="product-image-upload-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={disabled}
            onChange={handleFileInputChange}
            className="sr-only"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#291C14] hover:border-[#8B5E3C] hover:text-[#8B5E3C] transition-colors cursor-pointer"
          >
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {mode === "edit" && !selectedFile
                ? "Replace Image"
                : "Browse Files"}
            </span>
          </button>

          {removeRequested ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                onToggleRemoveImage(false);
                onSelectLocalAsset(currentImageUrl);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5DDD3] bg-white px-3 py-2 text-xs font-medium text-[#8B5E3C] hover:bg-[#F8F6F2] cursor-pointer"
            >
              Cancel removal
            </button>
          ) : null}
        </div>
      </div>

      {/* Optional Local Café Asset Presets */}
      <div>
        <p className="mb-2 text-xs font-medium text-[#8B796B]">
          Or choose a built-in café placeholder image:
        </p>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
          {APPROVED_LOCAL_IMAGES.map((asset) => {
            const isSelected =
              !selectedFile &&
              !removeRequested &&
              selectedLocalAsset === asset.src;

            return (
              <button
                key={asset.src}
                type="button"
                disabled={disabled}
                onClick={() => handlePickLocalAsset(asset.src)}
                title={asset.label}
                aria-label={`Select ${asset.label}`}
                aria-pressed={isSelected}
                className={`relative aspect-square overflow-hidden rounded-lg border-2 transition-all cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C] ${
                  isSelected
                    ? "border-[#8B5E3C] ring-2 ring-[#8B5E3C]/25"
                    : "border-[#E5DDD3] hover:border-[#C28B52]"
                }`}
              >
                <Image
                  src={asset.src}
                  alt={asset.label}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>

      {displayError ? (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-[#DC2626]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{displayError}</span>
        </p>
      ) : null}
    </div>
  );
}
