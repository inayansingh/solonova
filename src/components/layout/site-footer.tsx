import Link from "next/link";
import { BRAND } from "@/config/brand";
import { SoloNovaLogo } from "./logo";
import { Container } from "@/components/ui";

const FOOTER_COLUMNS = [
  {
    title: "Solutions",
    links: [
      { label: "Platform Overview", href: "/solutions" },
      { label: "Influencer Marketing", href: "/influencer-marketing" },
      { label: "Creator Intelligence", href: "/creator-intelligence" },
      { label: "Pricing Intelligence", href: "/pricing-intelligence" },
      { label: "Campaign Management", href: "/campaign-management" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "For Businesses", href: "/for-businesses" },
      { label: "For Creators", href: "/for-creators" },
      { label: "Join SoloNova", href: "/register" },
      { label: "Login", href: "/login" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About SoloNova", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-forest-deep text-white">
      <Container className="py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SoloNovaLogo tone="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              {BRAND.description}
            </p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
              {BRAND.tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-white/75 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p>
            Proposed domain: {BRAND.domain} &middot; Built for India, architected
            for global expansion.
          </p>
        </div>
      </Container>
    </footer>
  );
}
