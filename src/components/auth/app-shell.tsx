import Link from "next/link";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { SoloNovaLogo } from "@/components/layout/logo";
import { Badge, Button } from "@/components/ui";
import type { UserRole } from "@/types/domain";

export interface AppShellProps {
  role: UserRole | null;
  email: string;
  title: string;
  subtitle?: string;
  navItems: { label: string; href: string }[];
  children: React.ReactNode;
}

const ROLE_LABELS: Record<UserRole, string> = {
  business: "Business",
  creator: "Creator",
  freelancer: "Freelancer",
  admin: "Administrator",
};

export function AppShell({
  role,
  email,
  title,
  subtitle,
  navItems,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-secondary lg:flex-row">
      <aside className="border-b border-border bg-surface-sidebar lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between px-5 lg:border-b lg:border-border">
          <SoloNovaLogo href="/" />
          {role ? (
            <Badge variant={role === "admin" ? "error" : role === "creator" ? "champagne" : "forest"}>
              {ROLE_LABELS[role]}
            </Badge>
          ) : null}
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:p-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-hover hover:text-forest-deep"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden border-t border-border p-4 lg:mt-auto lg:block">
          <p className="truncate text-xs text-ink-muted">{email}</p>
          <form action={signOutAction} className="mt-3">
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full justify-start"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-surface-white px-4 py-4 sm:px-8">
          <div className="min-w-0">
            <h1 className="font-serif text-2xl font-medium text-forest-deep">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-0.5 text-sm text-ink-secondary">{subtitle}</p>
            ) : null}
          </div>
          <form action={signOutAction} className="lg:hidden">
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </form>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
