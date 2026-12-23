/**
 * The company that sells and supports this software (you), as opposed to the
 * school using it. Shown in the footer, the demo, the product page
 * (/school-management-software), search-engine data and /llms.txt.
 *
 * Change the details here, or override them per deployment with the
 * NEXT_PUBLIC_VENDOR_* environment variables.
 */
const phone = process.env.NEXT_PUBLIC_VENDOR_PHONE ?? "+923029154977";
const digits = phone.replace(/[^\d]/g, "");

export const VENDOR = {
  /** Product name. */
  brand: process.env.NEXT_PUBLIC_APP_NAME ?? "IlmTrack",
  email: process.env.NEXT_PUBLIC_VENDOR_EMAIL ?? "mi2694598@gmail.com",
  /** E.164, used in tel: links and structured data. */
  phone,
  /** Pretty form for display: +92 302 9154977 */
  phoneDisplay: digits.startsWith("92") && digits.length === 12 ? `+92 ${digits.slice(2, 5)} ${digits.slice(5)}` : phone,
  whatsappUrl: `https://wa.me/${digits}?text=${encodeURIComponent(
    "Assalam o Alaikum! I saw IlmTrack school management software and would like to know more for my school."
  )}`,
  country: "Pakistan",
  /** The marketing page for the software itself. */
  productPath: "/school-management-software",
} as const;
