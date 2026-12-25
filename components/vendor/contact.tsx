import { Mail, MessageCircle, Phone } from "lucide-react";
import { VENDOR } from "@/lib/vendor";
import { cn } from "@/lib/utils";

/** Email · phone · WhatsApp links for the software vendor. */
export function VendorContactLinks({ className, light = false }: { className?: string; light?: boolean }) {
  const link = cn(
    "inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline",
    light ? "text-white/80 hover:text-white" : "text-slate-600 hover:text-brand-700 dark:text-slate-300 dark:hover:text-white"
  );
  const icon = cn("h-4 w-4 shrink-0", light ? "text-gold-300" : "text-brand-600 dark:text-gold-300");
  return (
    <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-2 text-sm", className)}>
      <a href={`tel:${VENDOR.phone}`} className={link}>
        <Phone className={icon} /> {VENDOR.phoneDisplay}
      </a>
      <a href={VENDOR.whatsappUrl} target="_blank" rel="noopener noreferrer" className={link}>
        <MessageCircle className={icon} /> WhatsApp
      </a>
      <a href={`mailto:${VENDOR.email}`} className={link}>
        <Mail className={icon} /> {VENDOR.email}
      </a>
    </div>
  );
}

/** Floating "Chat on WhatsApp" button for public pages. */
export function WhatsAppButton() {
  return (
    <a
      href={VENDOR.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ${VENDOR.brand} on WhatsApp`}
      className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-sm font-semibold text-white shadow-lg sm:px-4 sm:py-3 shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#1fb757] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
        <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.43 9.43 0 0 1-4.8-1.31l-.35-.21-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44a9.4 9.4 0 0 1 6.68 2.77 9.38 9.38 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.45 9.44m8.04-17.48A11.3 11.3 0 0 0 12.05.7C5.78.7.68 5.8.68 12.06c0 2 .52 3.96 1.52 5.68L.58 23.7l6.1-1.6a11.36 11.36 0 0 0 5.37 1.37h.01c6.26 0 11.36-5.1 11.36-11.37 0-3.03-1.18-5.89-3.33-8.03" />
      </svg>
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
