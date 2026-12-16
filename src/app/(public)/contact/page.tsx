import type { Metadata } from "next";
import { siteConfig } from "@/data/siteConfig";
import { ContactDetails } from "@/components/contact/ContactDetails";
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
      <section
        aria-label="Contact information and enquiry form"
        className="bg-obsidian py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <ContactDetails />

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
