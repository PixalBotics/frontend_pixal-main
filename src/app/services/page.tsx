import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Services from "@/components/Services";
import { CORE_KEYWORDS, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Software Development & AI Services | Pixalbotics" },
  description:
    "Explore Pixalbotics software services, including web development, mobile app development, AI solutions, CRM & GoHighLevel, and digital marketing.",
  keywords: [...CORE_KEYWORDS, "software services"],
  alternates: { canonical: `${SITE_URL}/services` },
};

const links = [
  { href: "/services/web-development", label: "Web Development Services" },
  { href: "/services/mobile-app-development", label: "Mobile App Development" },
  { href: "/services/ai-solutions", label: "AI Solutions" },
  { href: "/services/crm-gohighlevel", label: "CRM & GoHighLevel" },
  { href: "/services/digital-marketing", label: "Digital Marketing & Design", wide: true },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Our Services"
        description="Software development and growth solutions tailored for growth-focused brands."
        badge="Expert Solutions"
        topic="backend"
      />
      <Services />
      <section className="w-full border-b border-pb-border bg-pb-bg pb-16">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-3xl font-semibold text-pb-text">
            Service Categories
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-sm border border-pb-border bg-pb-secondary p-4 font-medium text-pb-text transition-colors hover:border-pb-accent/40 ${
                  link.wide ? "sm:col-span-2" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
