"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, RefreshCw, RotateCcw, Save } from "lucide-react";
import { initialBusinessSettings } from "@/data/settings";
import type { BusinessHoursEntry } from "@/data/siteConfig";
import { ApiClientError, apiRequest } from "@/lib/api-client";
import { useMenu } from "@/providers/MenuProvider";
import type { BusinessSettings } from "@/types/settings";

interface SettingsErrors {
  shopName?: string;
  email?: string;
  phone?: string;
  addressLine1?: string;
  instagramUrl?: string;
  facebookUrl?: string;
}

function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function AdminSettingsPage() {
  const { setBusinessSettings, showNotification } = useMenu();

  const [shopName, setShopName] = useState(initialBusinessSettings.shopName);
  const [email, setEmail] = useState(initialBusinessSettings.email);
  const [phone, setPhone] = useState(initialBusinessSettings.phone);
  const [addressLine1, setAddressLine1] = useState(
    initialBusinessSettings.addressLine1
  );
  const [addressLine2, setAddressLine2] = useState(
    initialBusinessSettings.addressLine2
  );
  const [openingHours, setOpeningHours] = useState<BusinessHoursEntry[]>(
    initialBusinessSettings.openingHours.map((entry) => ({ ...entry }))
  );
  const [instagramUrl, setInstagramUrl] = useState(
    initialBusinessSettings.instagramUrl
  );
  const [facebookUrl, setFacebookUrl] = useState(
    initialBusinessSettings.facebookUrl
  );

  const [errors, setErrors] = useState<SettingsErrors>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const applySettings = useCallback((data: BusinessSettings) => {
    setShopName(data.shopName);
    setEmail(data.email);
    setPhone(data.phone);
    setAddressLine1(data.addressLine1);
    setAddressLine2(data.addressLine2);
    setOpeningHours(
      data.openingHours.length > 0
        ? data.openingHours.map((slot) => ({ ...slot }))
        : initialBusinessSettings.openingHours.map((slot) => ({ ...slot }))
    );
    setInstagramUrl(data.instagramUrl);
    setFacebookUrl(data.facebookUrl);
  }, []);

  const [reloadTick, setReloadTick] = useState(0);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setLoadError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    apiRequest<BusinessSettings>("/api/settings")
      .then((data) => {
        if (cancelled) return;
        applySettings(data);
        setBusinessSettings(data);
        setLoadError(null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : "Unable to load business settings."
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applySettings, setBusinessSettings, reloadTick]);

  const validate = (): boolean => {
    const nextErrors: SettingsErrors = {};

    if (!shopName.trim()) {
      nextErrors.shopName = "Coffee shop name is required.";
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid business email address.";
    }

    if (!phone.trim() || phone.trim().length < 7) {
      nextErrors.phone = "Please enter a valid telephone number.";
    }

    if (!addressLine1.trim()) {
      nextErrors.addressLine1 = "Street address is required.";
    }

    if (instagramUrl.trim() && !isValidUrl(instagramUrl.trim())) {
      nextErrors.instagramUrl =
        "Please enter a valid URL starting with https://";
    }

    if (facebookUrl.trim() && !isValidUrl(facebookUrl.trim())) {
      nextErrors.facebookUrl =
        "Please enter a valid URL starting with https://";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleHourChange = (
    index: number,
    field: keyof BusinessHoursEntry,
    value: string
  ) => {
    setOpeningHours((prev) =>
      prev.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot))
    );
  };

  const saveSettings = async (
    payload: Omit<BusinessSettings, "updatedAt">,
    successTitle: string,
    successMessage: string
  ) => {
    setIsSubmitting(true);
    try {
      const updated = await apiRequest<BusinessSettings>("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      applySettings(updated);
      setBusinessSettings(updated);
      showNotification(successTitle, {
        message: successMessage,
        tone: "success",
      });
    } catch (err) {
      if (err instanceof ApiClientError && err.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      showNotification("Could not save settings", {
        message: err instanceof Error ? err.message : "Unexpected error.",
        tone: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    await saveSettings(
      {
        shopName: shopName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim(),
        openingHours: openingHours.map((slot) => ({
          days: slot.days.trim(),
          hours: slot.hours.trim(),
        })),
        instagramUrl: instagramUrl.trim(),
        facebookUrl: facebookUrl.trim(),
      },
      "Business settings saved",
      "Your café details were updated in MongoDB and reflected on the website."
    );
  };

  const handleResetDefaults = async () => {
    if (isSubmitting) return;
    setErrors({});
    await saveSettings(
      {
        shopName: initialBusinessSettings.shopName,
        email: initialBusinessSettings.email,
        phone: initialBusinessSettings.phone,
        addressLine1: initialBusinessSettings.addressLine1,
        addressLine2: initialBusinessSettings.addressLine2,
        openingHours: initialBusinessSettings.openingHours,
        instagramUrl: initialBusinessSettings.instagramUrl,
        facebookUrl: initialBusinessSettings.facebookUrl,
      },
      "Settings restored",
      "Reverted to the default Ember & Bean configuration in MongoDB."
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-56 animate-pulse rounded-lg bg-[#E5DDD3]/60" />
        <div className="h-96 animate-pulse rounded-xl border border-[#E5DDD3] bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#291C14] sm:text-3xl">
            Business Settings
          </h1>
          <p className="mt-1 text-sm text-[#8B796B]">
            Update your café contact details, opening hours, and social links.
          </p>
        </div>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => void handleResetDefaults()}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5DDD3] bg-white px-3.5 py-2 text-xs font-medium text-[#291C14] hover:bg-[#F8F6F2] transition-colors cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset to Defaults</span>
        </button>
      </div>

      {loadError ? (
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
                Could not load business settings
              </p>
              <p className="mt-0.5 text-xs text-[#8B796B]">{loadError}</p>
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
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="lg:col-span-7 rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs space-y-5">
            <div className="border-b border-[#E5DDD3] pb-3.5">
              <h2 className="text-base font-semibold text-[#291C14]">
                Café Identity &amp; Contact
              </h2>
              <p className="mt-0.5 text-xs text-[#8B796B]">
                Public details displayed on your website footer and Contact Us page.
              </p>
            </div>

            <div>
              <label
                htmlFor="settings-shop-name"
                className="block text-sm font-medium text-[#291C14]"
              >
                Coffee Shop Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="settings-shop-name"
                type="text"
                disabled={isSubmitting}
                value={shopName}
                onChange={(e) => {
                  setShopName(e.target.value);
                  if (errors.shopName)
                    setErrors((prev) => ({ ...prev, shopName: undefined }));
                }}
                className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] focus:outline-none focus:ring-2 ${
                  errors.shopName
                    ? "border-[#DC2626] focus:ring-[#DC2626]/20"
                    : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
                }`}
              />
              {errors.shopName ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
                  {errors.shopName}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-email"
                  className="block text-sm font-medium text-[#291C14]"
                >
                  Business Email <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="settings-email"
                  type="email"
                  disabled={isSubmitting}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email)
                      setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-[#DC2626] focus:ring-[#DC2626]/20"
                      : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
                  }`}
                />
                {errors.email ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="settings-phone"
                  className="block text-sm font-medium text-[#291C14]"
                >
                  Telephone Number <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="settings-phone"
                  type="tel"
                  disabled={isSubmitting}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone)
                      setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] focus:outline-none focus:ring-2 ${
                    errors.phone
                      ? "border-[#DC2626] focus:ring-[#DC2626]/20"
                      : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
                  }`}
                />
                {errors.phone ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
                    {errors.phone}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-address-1"
                  className="block text-sm font-medium text-[#291C14]"
                >
                  Address Line 1 <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="settings-address-1"
                  type="text"
                  disabled={isSubmitting}
                  value={addressLine1}
                  onChange={(e) => {
                    setAddressLine1(e.target.value);
                    if (errors.addressLine1)
                      setErrors((prev) => ({
                        ...prev,
                        addressLine1: undefined,
                      }));
                  }}
                  className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] focus:outline-none focus:ring-2 ${
                    errors.addressLine1
                      ? "border-[#DC2626] focus:ring-[#DC2626]/20"
                      : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
                  }`}
                />
                {errors.addressLine1 ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
                    {errors.addressLine1}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="settings-address-2"
                  className="block text-sm font-medium text-[#291C14]"
                >
                  City / Address Line 2
                </label>
                <input
                  id="settings-address-2"
                  type="text"
                  disabled={isSubmitting}
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5DDD3] bg-white px-3.5 py-2.5 text-sm text-[#291C14] focus:border-[#8B5E3C] focus:outline-none focus:ring-2 focus:ring-[#8B5E3C]/20"
                />
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-[#E5DDD3] pb-3.5">
                <h2 className="text-base font-semibold text-[#291C14]">
                  Opening Hours
                </h2>
                <p className="mt-0.5 text-xs text-[#8B796B]">
                  Displayed on the Contact page and website footer.
                </p>
              </div>

              {openingHours.map((slot, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] p-3.5 sm:grid-cols-2"
                >
                  <div>
                    <label
                      htmlFor={`hours-days-${index}`}
                      className="block text-xs font-medium text-[#8B796B]"
                    >
                      Days
                    </label>
                    <input
                      id={`hours-days-${index}`}
                      type="text"
                      disabled={isSubmitting}
                      value={slot.days}
                      onChange={(e) =>
                        handleHourChange(index, "days", e.target.value)
                      }
                      className="mt-1 w-full rounded-md border border-[#E5DDD3] bg-white px-2.5 py-1.5 text-xs text-[#291C14] focus:border-[#8B5E3C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`hours-time-${index}`}
                      className="block text-xs font-medium text-[#8B796B]"
                    >
                      Hours
                    </label>
                    <input
                      id={`hours-time-${index}`}
                      type="text"
                      disabled={isSubmitting}
                      value={slot.hours}
                      onChange={(e) =>
                        handleHourChange(index, "hours", e.target.value)
                      }
                      className="mt-1 w-full rounded-md border border-[#E5DDD3] bg-white px-2.5 py-1.5 text-xs text-[#291C14] focus:border-[#8B5E3C] focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-[#E5DDD3] pb-3.5">
                <h2 className="text-base font-semibold text-[#291C14]">
                  Social Media Links
                </h2>
              </div>

              <div>
                <label
                  htmlFor="settings-instagram"
                  className="block text-sm font-medium text-[#291C14]"
                >
                  Instagram URL
                </label>
                <input
                  id="settings-instagram"
                  type="url"
                  disabled={isSubmitting}
                  value={instagramUrl}
                  onChange={(e) => {
                    setInstagramUrl(e.target.value);
                    if (errors.instagramUrl)
                      setErrors((prev) => ({
                        ...prev,
                        instagramUrl: undefined,
                      }));
                  }}
                  className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#291C14] focus:outline-none focus:ring-2 ${
                    errors.instagramUrl
                      ? "border-[#DC2626] focus:ring-[#DC2626]/20"
                      : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
                  }`}
                />
                {errors.instagramUrl ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
                    {errors.instagramUrl}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="settings-facebook"
                  className="block text-sm font-medium text-[#291C14]"
                >
                  Facebook URL
                </label>
                <input
                  id="settings-facebook"
                  type="url"
                  disabled={isSubmitting}
                  value={facebookUrl}
                  onChange={(e) => {
                    setFacebookUrl(e.target.value);
                    if (errors.facebookUrl)
                      setErrors((prev) => ({
                        ...prev,
                        facebookUrl: undefined,
                      }));
                  }}
                  className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#291C14] focus:outline-none focus:ring-2 ${
                    errors.facebookUrl
                      ? "border-[#DC2626] focus:ring-[#DC2626]/20"
                      : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
                  }`}
                />
                {errors.facebookUrl ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
                    {errors.facebookUrl}
                  </p>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E5DDD3] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#8B796B]">
            SMTP email routing remains configured securely via server environment variables.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B5E3C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#724b2f] transition-colors cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
