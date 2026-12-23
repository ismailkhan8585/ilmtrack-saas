import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/landing-nav";
import { Hero } from "@/components/landing/hero";
import { Campuses } from "@/components/landing/campuses";
import { Features } from "@/components/landing/features";
import { Portals } from "@/components/landing/portals";
import { Admissions } from "@/components/landing/admissions";
import { FAQ } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";
import { createMetadata } from "@/lib/seo";
import { getPublicSchool } from "@/lib/school";
import { isDemoMode } from "@/lib/demo";
import { VENDOR } from "@/lib/vendor";
import { PRODUCT_DESCRIPTION, PRODUCT_KEYWORDS } from "@/lib/product-content";
import { WhatsAppButton } from "@/components/vendor/contact";
import { env } from "@/lib/env";

// Refresh school & campus details every 10 minutes.
export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  // The public demo's home page sells the software, so search engines index it as such.
  if (isDemoMode()) {
    return {
      ...createMetadata({
        title: `${VENDOR.brand}: School Management Software in Pakistan · Free Live Demo`,
        description: PRODUCT_DESCRIPTION,
        path: "/",
      }),
      keywords: PRODUCT_KEYWORDS,
    };
  }
  const school = await getPublicSchool();
  return createMetadata({
    title: school.name,
    description:
      school.tagline ??
      `${school.name} — ${school.totals.branches > 1 ? `${school.totals.branches} campuses, ` : ""}strong academics and a connected parent portal. Admissions open.`,
    path: "/",
  });
}

export default async function HomePage() {
  const school = await getPublicSchool();
  const demo = isDemoMode();
  const schoolLd = {
    "@context": "https://schema.org",
    "@type": "School",
    name: school.name,
    description: school.tagline ?? undefined,
    telephone: school.phone ?? undefined,
    email: school.email ?? undefined,
    url: school.website ?? undefined,
    department: school.branches.map((b) => ({
      "@type": "School",
      name: `${school.name} — ${b.name}`,
      telephone: b.phone ?? undefined,
      address: b.address ? { "@type": "PostalAddress", streetAddress: b.address, addressLocality: b.city ?? undefined, addressCountry: "PK" } : undefined,
    })),
  };

  // In the demo, the sample school isn't real: describe the software instead.
  const jsonLd = demo
    ? {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: VENDOR.brand,
        description: PRODUCT_DESCRIPTION,
        url: `${env.NEXT_PUBLIC_APP_URL}${VENDOR.productPath}`,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        publisher: { "@type": "Organization", name: VENDOR.brand, email: VENDOR.email, telephone: VENDOR.phone },
      }
    : schoolLd;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {demo && <WhatsAppButton />}
      <LandingNav schoolName={school.name} tagline={school.tagline} demo={isDemoMode()} />
      <main>
        <Hero school={school} demo={isDemoMode()} />
        <Campuses branches={school.branches} />
        <Features />
        <Portals />
        <Admissions school={school} />
        <FAQ />
      </main>
      <Footer school={school} />
    </>
  );
}
