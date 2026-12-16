import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Services from "@/components/Services";
import ServiceCategories from "@/components/ServiceCategories";
import { CORE_KEYWORDS, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Software Development & AI Services | Pixalbotics" },
  description:
    "Explore Pixalbotics software services, including web development, mobile app development, AI solutions, CRM & GoHighLevel, and digital marketing.",
  keywords: [...CORE_KEYWORDS, "software services"],
  alternates: { canonical: `${SITE_URL}/services` },
};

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
      <ServiceCategories />
    </>
  );
}
