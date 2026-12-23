import type { Metadata } from "next";
import { env } from "@/lib/env";

const APP_URL = env.NEXT_PUBLIC_APP_URL;

/** Page metadata. `title` is used as-is for the home page and suffixed elsewhere. */
export function createMetadata({
  title,
  description,
  path = "",
  noIndex = false,
  siteName,
}: {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  siteName?: string;
}): Metadata {
  const fullTitle = siteName ? `${title} | ${siteName}` : title;
  const url = `${APP_URL}${path}`;

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(APP_URL),
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteName ?? title,
      locale: "en_PK",
      type: "website",
    },
    twitter: { card: "summary", title: fullTitle, description },
  };
}
