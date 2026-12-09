import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import { siteConfig } from "@/data/siteConfig";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Ember & Bean for enquiries, café hours, location details, and hospitality.",
  openGraph: {
    title: `Contact Us | ${siteConfig.brand.name}`,
    description:
      "Visit Ember & Bean or send us a message regarding coffee offerings, events, or enquiries.",
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <>
      {/* Page Hero */}
      <section className="bg-obsidian pt-32 pb-16 sm:pt-40 sm:pb-20 border-b border-subtle/70">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-caramel/75" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">
                GET IN TOUCH
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] tracking-tight text-cream">
              Conversations Begin Over Coffee.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-latte/90">
              Whether you are planning a visit, inquiring about specialty
              offerings, or simply want to connect, we are always glad to hear
              from you.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Details + Form */}
      <section aria-label="Contact information and enquiry form" className="bg-obsidian py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Business Details */}
            <aside className="lg:col-span-5 space-y-10">
              <div className="space-y-6">
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-cream">
                  Visit the Roastery &amp; Bar
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-muted">
                  Stop by for an espresso at the bar, a quiet table to read or
                  work, or warm hospitality throughout the day.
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
                      {siteConfig.contact.addressLine1}
                      <br />
                      {siteConfig.contact.addressLine2}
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
                      href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                      className="mt-1.5 inline-block text-sm sm:text-base text-latte hover:text-caramel transition-colors"
                    >
                      {siteConfig.contact.phone}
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
                      href={`mailto:${siteConfig.contact.email}`}
                      className="mt-1.5 inline-block text-sm sm:text-base text-latte hover:text-caramel transition-colors break-all"
                    >
                      {siteConfig.contact.email}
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
                      {siteConfig.contact.hours.map((slot) => (
                        <li
                          key={slot.days}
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
                  <a
                    href={siteConfig.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 border border-subtle bg-espresso/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-latte hover:border-caramel hover:text-caramel transition-colors"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={siteConfig.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 border border-subtle bg-espresso/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-latte hover:border-caramel hover:text-caramel transition-colors"
                  >
                    <FacebookIcon className="h-4 w-4" />
                    <span>Facebook</span>
                  </a>
                </div>
              </div>
            </aside>

            {/* Interactive Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
