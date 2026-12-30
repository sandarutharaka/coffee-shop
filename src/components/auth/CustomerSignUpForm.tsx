"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  Camera,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
} from "lucide-react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { isValidPhoneNumber } from "@/lib/validations/auth";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

interface SignUpErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  address?: string;
  phoneNumber?: string;
  profilePicture?: string;
}

function getPasswordStrength(password: string): {
  label: string;
  score: number;
  barClass: string;
} {
  if (!password) return { label: "", score: 0, barClass: "bg-[#E5DDD3]" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) {
    return { label: "Weak", score: 1, barClass: "bg-[#DC2626]" };
  }
  if (score <= 4) {
    return { label: "Good", score: 2, barClass: "bg-[#C28B52]" };
  }
  return { label: "Strong", score: 3, barClass: "bg-[#387747]" };
}

export function CustomerSignUpForm() {
  const router = useRouter();
  const { update: updateSession } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [errors, setErrors] = useState<SignUpErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      setErrors((prev) => ({
        ...prev,
        profilePicture: "Only JPG, JPEG, PNG, and WEBP images are supported.",
      }));
      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setErrors((prev) => ({
        ...prev,
        profilePicture: "The selected image file is empty.",
      }));
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        profilePicture: "Profile picture must be 3 MB or smaller.",
      }));
      event.target.value = "";
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setProfileFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, profilePicture: undefined }));
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setProfileFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setErrors((prev) => ({ ...prev, profilePicture: undefined }));
  };

  const validate = (): boolean => {
    const next: SignUpErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedAddress = address.trim();
    const trimmedPhone = phoneNumber.trim();

    if (!trimmedName || trimmedName.length < 2) {
      next.name = "Full name must be at least 2 characters.";
    } else if (trimmedName.length > 80) {
      next.name = "Full name cannot exceed 80 characters.";
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = "Please enter a valid email address.";
    }

    if (!password) {
      next.password = "Password is required.";
    } else if (password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    } else if (
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      next.password =
        "Include at least one uppercase letter, one lowercase letter, and one number.";
    }

    if (!confirmPassword) {
      next.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      next.confirmPassword = "Passwords do not match.";
    }

    if (!trimmedAddress || trimmedAddress.length < 5) {
      next.address = "Please enter your delivery or residential address.";
    } else if (trimmedAddress.length > 300) {
      next.address = "Address cannot exceed 300 characters.";
    }

    if (!trimmedPhone) {
      next.phoneNumber = "Phone number is required.";
    } else if (!isValidPhoneNumber(trimmedPhone)) {
      next.phoneNumber =
        "Enter a valid Sri Lankan (e.g. 077 123 4567) or international phone number.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setFormError(null);
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.set("name", name.trim());
      formData.set("email", email.trim().toLowerCase());
      formData.set("password", password);
      formData.set("confirmPassword", confirmPassword);
      formData.set("address", address.trim());
      formData.set("phoneNumber", phoneNumber.trim());
      if (profileFile) {
        formData.set("profilePicture", profileFile);
      }

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !payload.success) {
        if (payload.errors) {
          setErrors((prev) => ({ ...prev, ...payload.errors }));
        }
        setFormError(
          payload.message ?? "Unable to create your account. Please try again."
        );
        return;
      }

      await updateSession();
      router.push("/account");
      router.refresh();
    } catch {
      setFormError("Network error while creating your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const strength = getPasswordStrength(password);

  return (
    <>
      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#DC2626]/35 bg-white p-3.5 text-xs leading-relaxed text-[#DC2626]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Profile Picture Upload */}
        <div className="rounded-xl border border-[#E5DDD3] bg-white p-4">
          <span className="block text-sm font-medium text-[#291C14]">
            Profile Picture{" "}
            <span className="text-xs font-normal text-[#8B796B]">(Optional)</span>
          </span>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#E5DDD3] bg-[#F8F6F2] flex items-center justify-center">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Selected profile preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-7 w-7 text-[#8B796B]" aria-hidden="true" />
              )}
            </div>

            <div className="flex flex-1 flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                id="signup-avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isSubmitting}
                onChange={handleImageChange}
                className="sr-only"
              />
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-3 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C] hover:bg-white transition-colors cursor-pointer disabled:opacity-60"
              >
                <Camera className="h-3.5 w-3.5 text-[#8B5E3C]" aria-hidden="true" />
                <span>{previewUrl ? "Change Photo" : "Upload Photo"}</span>
              </button>

              {previewUrl ? (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleRemoveImage}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DC2626]/25 bg-white px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              ) : null}

              <p className="w-full text-[11px] text-[#8B796B]">
                JPG, PNG, or WEBP up to 3 MB.
              </p>
            </div>
          </div>
          {errors.profilePicture ? (
            <p role="alert" className="mt-2 text-xs font-medium text-[#DC2626]">
              {errors.profilePicture}
            </p>
          ) : null}
        </div>

        {/* Full Name */}
        <div>
          <label
            htmlFor="signup-name"
            className="block text-sm font-medium text-[#291C14]"
          >
            Full Name <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative mt-1.5">
            <User
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B796B]"
            />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={name}
              disabled={isSubmitting}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="Kasun Perera"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "signup-name-error" : undefined}
              className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/75 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                errors.name
                  ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                  : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
              }`}
            />
          </div>
          {errors.name ? (
            <p
              id="signup-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[#DC2626]"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="signup-email"
            className="block text-sm font-medium text-[#291C14]"
          >
            Email Address <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative mt-1.5">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B796B]"
            />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={isSubmitting}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="kasun@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "signup-email-error" : undefined}
              className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/75 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                errors.email
                  ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                  : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
              }`}
            />
          </div>
          {errors.email ? (
            <p
              id="signup-email-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[#DC2626]"
            >
              {errors.email}
            </p>
          ) : null}
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="signup-phone"
            className="block text-sm font-medium text-[#291C14]"
          >
            Phone Number <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative mt-1.5">
            <Phone
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B796B]"
            />
            <input
              id="signup-phone"
              type="tel"
              autoComplete="tel"
              value={phoneNumber}
              disabled={isSubmitting}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                if (errors.phoneNumber) {
                  setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                }
              }}
              placeholder="077 123 4567 or +94 77 123 4567"
              aria-invalid={Boolean(errors.phoneNumber)}
              aria-describedby={errors.phoneNumber ? "signup-phone-error" : undefined}
              className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/75 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                errors.phoneNumber
                  ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                  : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
              }`}
            />
          </div>
          {errors.phoneNumber ? (
            <p
              id="signup-phone-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[#DC2626]"
            >
              {errors.phoneNumber}
            </p>
          ) : null}
        </div>

        {/* Address */}
        <div>
          <label
            htmlFor="signup-address"
            className="block text-sm font-medium text-[#291C14]"
          >
            Address <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative mt-1.5">
            <MapPin
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#8B796B]"
            />
            <textarea
              id="signup-address"
              rows={2}
              autoComplete="street-address"
              value={address}
              disabled={isSubmitting}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) {
                  setErrors((prev) => ({ ...prev, address: undefined }));
                }
              }}
              placeholder="No. 42, Galle Road, Colombo 03"
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? "signup-address-error" : undefined}
              className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/75 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                errors.address
                  ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                  : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
              }`}
            />
          </div>
          {errors.address ? (
            <p
              id="signup-address-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[#DC2626]"
            >
              {errors.address}
            </p>
          ) : null}
        </div>

        {/* Password + Strength */}
        <div>
          <PasswordInput
            id="signup-password"
            label="Password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={password}
            disabled={isSubmitting}
            leftIcon={<Lock className="h-4 w-4" />}
            onChange={(val) => {
              setPassword(val);
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            error={errors.password}
          />
          {password ? (
            <div className="mt-2 flex items-center gap-2">
              <div className="grid flex-1 grid-cols-3 gap-1.5">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-1 rounded-full transition-colors ${
                      strength.score >= step ? strength.barClass : "bg-[#E5DDD3]"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-medium text-[#8B796B]">
                {strength.label}
              </span>
            </div>
          ) : null}
        </div>

        {/* Confirm Password */}
        <PasswordInput
          id="signup-confirm-password"
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          disabled={isSubmitting}
          leftIcon={<Lock className="h-4 w-4" />}
          onChange={(val) => {
            setConfirmPassword(val);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }
          }}
          error={errors.confirmPassword}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B5E3C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#724b2f] transition-colors cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Creating Account...</span>
            </>
          ) : (
            <span>Create Customer Account</span>
          )}
        </button>

        <p className="pt-1 text-center text-xs text-[#8B796B]">
          Already have an account?{" "}
          <Link
            href="/signin"
            className="font-semibold text-[#8B5E3C] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </>
  );
}
