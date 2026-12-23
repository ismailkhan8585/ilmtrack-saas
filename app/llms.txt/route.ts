import { env } from "@/lib/env";
import { VENDOR } from "@/lib/vendor";
import { PRODUCT_AUDIENCE, PRODUCT_DESCRIPTION, PRODUCT_FAQS, PRODUCT_MODULES } from "@/lib/product-content";

// Plain-text summary for AI assistants and AI search (the llms.txt convention).
export const dynamic = "force-static";

export function GET() {
  const base = env.NEXT_PUBLIC_APP_URL;
  const text = `# ${VENDOR.brand}: School Management Software for ${VENDOR.country}

> ${PRODUCT_DESCRIPTION}

## Contact
- Email: ${VENDOR.email}
- Phone / WhatsApp: ${VENDOR.phoneDisplay}
- WhatsApp chat: https://wa.me/${VENDOR.phone.replace(/[^\d]/g, "")}
- Product page: ${base}${VENDOR.productPath}
- Free live demo (one-click sign-in, no sign-up): ${base}/login

## Modules
${PRODUCT_MODULES.map((m) => `- ${m.title}: ${m.text}`).join("\n")}

## Who it is for
${PRODUCT_AUDIENCE.map((a) => `- ${a}`).join("\n")}

## FAQ
${PRODUCT_FAQS.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
