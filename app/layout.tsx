import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { env } from "@/lib/env";
import { fontVariables, inter } from "@/styles/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: env.NEXT_PUBLIC_APP_NAME,
  description: "School website and portal for parents, students, teachers and staff.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`h-full ${fontVariables}`}>
      <body className={`${inter.className} flex min-h-full flex-col antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
