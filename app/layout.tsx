import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { createMetadata, softwareApplicationJsonLd } from "@/lib/seo";
import { fontVariables, inter } from "@/styles/fonts";
import "./globals.css";

export const metadata: Metadata = createMetadata({
  title: "Home",
  description:
    "IlmTrack — Pakistan's smartest school management system. Manage fees, attendance, results, and reports for schools, madrassas, and academies.",
  path: "/",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`h-full ${fontVariables}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareApplicationJsonLd),
          }}
        />
      </head>
      <body className={`${inter.className} min-h-full flex flex-col antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
