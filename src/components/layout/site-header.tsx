"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { SoloNovaLogo } from "./logo";
import { Container, LinkButton } from "@/components/ui";
import { cn } from "@/lib/utils";

const SOLUTION_LINKS = [
  {
    href: "/solutions",
    label: "Platform Overview",
    desc: "How the marketplace, verification and intelligence connect.",
  },
  {
    href: "/influencer-marketing",
    label: "Influencer Marketing",
    desc: "Structured brand-creator collaborations for modern teams.",
  },
  {
    href: "/creator-intelligence",
    label: "Creator Intelligence",
    desc: "Source-attributed metrics, completeness and risk signals.",
  },
  {
    href: "/pricing-intelligence",
    label: "Pricing Intelligence",
    desc: "Transparent deliverable estimates built beyond follower counts.",
  },
  {
    href: "/campaign-management",
    label: "Campaign Management",
    desc: "Briefs, proposals, revisions and approvals in one workspace.",
  },
];

const NAV_LINKS = [
  { href: "/for-businesses", label: "For Businesses" },
  { href: "/for-creators", label: "For Creators" },
  { href: "/creator-intelligence", label: "Intelligence" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isSolutionActive = SOLUTION_LINKS.some((l) => l.href === pathname);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface-white/95 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between gap-4">
        <SoloNovaLogo />

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          <div
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isSolutionActive
                  ? "text-forest-deep bg-forest-soft"
                  : "text-ink-secondary hover:text-forest-deep hover:bg-surface-hover",
              )}
            >
              Solutions
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  dropdownOpen && "rotate-180",
                )}
              />
            </button>

            {dropdownOpen ? (
              <div className="absolute left-0 top-full pt-2 w-[340px]">
                <div className="rounded-xl border border-border bg-surface-white p-2 shadow-card">
                  {SOLUTION_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDropdownOpen(false)}
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-surface-hover"
                    >
                      <p className="text-sm font-medium text-forest-deep">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                        {item.desc}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-forest-deep bg-forest-soft"
                    : "text-ink-secondary hover:text-forest-deep hover:bg-surface-hover",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <LinkButton href="/login" variant="ghost" size="sm">
            Login
          </LinkButton>
          <LinkButton href="/register" variant="primary" size="sm">
            Join SoloNova
          </LinkButton>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink-primary transition-colors hover:bg-surface-hover lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div className="border-t border-border bg-surface-white lg:hidden">
          <Container className="py-4 space-y-5">
            <div>
              <p className="px-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Solutions
              </p>
              <div className="mt-2 grid gap-1">
                {SOLUTION_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-medium",
                      pathname === item.href
                        ? "bg-forest-soft text-forest-deep"
                        : "text-ink-secondary hover:bg-surface-hover hover:text-forest-deep",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <div className="grid gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={`${link.href}-${link.label}`}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-medium",
                      pathname === link.href
                        ? "bg-forest-soft text-forest-deep"
                        : "text-ink-secondary hover:bg-surface-hover hover:text-forest-deep",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
              <LinkButton
                href="/login"
                variant="outline"
                size="md"
                onClick={() => setMobileOpen(false)}
              >
                Login
              </LinkButton>
              <LinkButton
                href="/register"
                variant="primary"
                size="md"
                onClick={() => setMobileOpen(false)}
              >
                Join SoloNova
              </LinkButton>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
