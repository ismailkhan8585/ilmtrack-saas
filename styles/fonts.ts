import {
  Inter,
  JetBrains_Mono,
  Noto_Nastaliq_Urdu,
  Plus_Jakarta_Sans,
} from "next/font/google";

export const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const notoNastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400"],
  variable: "--font-noto-nastaliq",
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const fontVariables = [
  plusJakarta.variable,
  inter.variable,
  notoNastaliq.variable,
  jetbrainsMono.variable,
].join(" ");
