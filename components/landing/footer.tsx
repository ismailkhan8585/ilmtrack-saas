import Link from "next/link";
import { Share2, MessageCircle, Link2, Camera } from "lucide-react";
import { Logo } from "@/components/shared/logo";

const links = {
  Product: ["Features", "Pricing", "Demo", "Integrations"],
  Company: ["About", "Blog", "Careers", "Contact"],
  Support: ["Help Center", "Documentation", "Status", "API"],
  Legal: ["Privacy", "Terms", "Security", "GDPR"],
};

export function Footer() {
  return (
    <footer className="bg-brand-900 text-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo light />
            <p className="mt-4 text-sm text-gray-300">
              Smart School Management for Every Institution
            </p>
            <p className="mt-2 font-urdu text-sm text-gray-300" dir="rtl">
              علم — Knowledge for every learner
            </p>
          </div>
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gold-500">
                {title}
              </h4>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item}>
                    <Link
                      href="#"
                      className="text-sm text-gray-300 transition-colors hover:text-white"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <p className="text-sm text-gray-300">
            © {new Date().getFullYear()} IlmTrack. Made with ❤️ in Pakistan
          </p>
          <div className="flex gap-4">
            {[Share2, MessageCircle, Link2, Camera].map((Icon, i) => (
              <Link
                key={i}
                href="#"
                className="rounded-full p-2 text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Icon className="h-5 w-5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
