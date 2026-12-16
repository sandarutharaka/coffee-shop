"use client";

import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import { useMenu } from "@/providers/MenuProvider";

export function ContactDetails() {
  const { businessSettings } = useMenu();

  return (
    <aside className="lg:col-span-5 space-y-10">
      <div className="space-y-6">
        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-cream">
          Visit the Roastery &amp; Bar
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-muted">
          Stop by for an espresso at the bar, a quiet table to read or work, or
          warm hospitality throughout the day.
        </p>
      </div>

      <div className="space-y-6 border-t border-subtle/70 pt-8">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-subtle bg-espresso/80 text-caramel">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel">
              Address
            </p>
            <p className="mt-1.5 text-sm sm:text-base text-latte">
              {businessSettings.addressLine1}
              {businessSettings.addressLine2 ? (
                <>
                  <br />
                  {businessSettings.addressLine2}
                </>
              ) : null}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-subtle bg-espresso/80 text-caramel">
            <Phone className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel">
              Telephone
            </p>
            <a
              href={`tel:${businessSettings.phone.replace(/\s+/g, "")}`}
              className="mt-1.5 inline-block text-sm sm:text-base text-latte hover:text-caramel transition-colors"
            >
              {businessSettings.phone}
            </a>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-subtle bg-espresso/80 text-caramel">
            <Mail className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel">
              Email
            </p>
            <a
              href={`mailto:${businessSettings.email}`}
              className="mt-1.5 inline-block text-sm sm:text-base text-latte hover:text-caramel transition-colors break-all"
            >
              {businessSettings.email}
            </a>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-subtle bg-espresso/80 text-caramel">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="w-full">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel">
              Opening Hours
            </p>
            <ul className="mt-2 space-y-2 text-sm">
              {businessSettings.openingHours.map((slot, index) => (
                <li
                  key={`${slot.days}-${index}`}
                  className="flex flex-wrap justify-between gap-2 text-latte"
                >
                  <span className="text-cream">{slot.days}</span>
                  <span className="text-muted">{slot.hours}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="border-t border-subtle/70 pt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel mb-4">
          Follow Us
        </p>
        <div className="flex items-center gap-3">
          {businessSettings.instagramUrl ? (
            <a
              href={businessSettings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 border border-subtle bg-espresso/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-latte hover:border-caramel hover:text-caramel transition-colors"
            >
              <InstagramIcon className="h-4 w-4" />
              <span>Instagram</span>
            </a>
          ) : null}
          {businessSettings.facebookUrl ? (
            <a
              href={businessSettings.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 border border-subtle bg-espresso/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-latte hover:border-caramel hover:text-caramel transition-colors"
            >
              <FacebookIcon className="h-4 w-4" />
              <span>Facebook</span>
            </a>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
