import Link from "next/link";
import { LEGAL_ABN, LEGAL_ENTITY } from "@/lib/legal";
import type { ReactNode } from "react";
import { HeaderAuth } from "@/components/auth/header-auth";
import { AuthPrefetch } from "@/components/auth/auth-prefetch";
import { MarketingMobileNav } from "@/components/marketing/mobile-nav";
import { Logo } from "@/components/ui/logo";
import { marketingNavItems } from "@/components/marketing/nav-items";
import { ExamsMenu } from "@/components/marketing/exams-menu";
import { MARKETPLACE_OPEN } from "@/lib/marketplace";

const footerLinks = [
  { href: "/naati/ccl", label: "NAATI CCL practice" },
  { href: "/naati/cpi", label: "NAATI CPI practice" },
  { href: "/exams/oet-speaking", label: "OET Speaking practice" },
  { href: "/exams/ielts-speaking", label: "IELTS Speaking practice" },
  { href: "/exams/amc-clinical-exam", label: "AMC clinical practice" },
  { href: "/exams/nmba-osce", label: "NMBA OSCE practice" },
  { href: "/exams", label: "All exams" },
  { href: "/interpreting", label: "Interpreting practice" },
  { href: "/interpreting/medical-interpreting-practice", label: "Medical interpreting" },
  { href: "/interpreting/ndis-interpreting", label: "NDIS interpreting" },
  { href: "/interpreting/telephone-interpreting-practice", label: "Telephone interpreting" },
  { href: "/naati/ccl/vocabulary", label: "CCL vocabulary" },
  { href: "/naati/ccl/languages", label: "NAATI CCL languages" },
  { href: "/blog", label: "Guides" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/for-interpreters", label: "For interpreters" },
  { href: "/staff-training", label: "Staff training" },
  { href: "/migrate-to-australia", label: "Migrating to Australia" },
  { href: "/migrate-to-australia#guides", label: "Migration guides" },
  { href: "/migrate-to-australia/skilled-migration-points-test", label: "PR points test guide" },
  { href: "/migrate-to-australia/english-test-for-australian-pr", label: "English tests for Australia" },
  { href: "/free-english-classes", label: "Free English classes" },
  { href: "/for-organizations", label: "For training providers" },
  ...(MARKETPLACE_OPEN
    ? [
        { href: "/sell-practice-courses", label: "Sell practice courses" },
        { href: "/marketplace", label: "Marketplace" },
      ]
    : []),
  { href: "/pricing", label: "Pricing" },
];

/** Public site frame: header, nav and footer. Used by marketing and signed-out marketplace pages. */
export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-paper print:hidden">
        <div className="relative mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Logo />
            <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
              {marketingNavItems.map((item) =>
                item.href === "/exams" ? (
                  <ExamsMenu key={item.href} />
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-gray-100"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <HeaderAuth />
            <MarketingMobileNav />
          </div>
        </div>
      </header>

      <AuthPrefetch />
      <div className="flex-1">{children}</div>

      <footer className="mt-20 bg-ink text-paper print:hidden">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-6 text-gray-300">
              Practise for your interpreting test or speaking exam out loud, get scored, and walk in ready.
            </p>
            <p className="mt-2 text-xs leading-5 text-gray-500">
              XINGO is independent and not affiliated with NAATI or any exam body.
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm">
            {footerLinks.map((item) => (
              <Link key={item.href} href={item.href} className="text-gray-300 hover:text-paper">
                {item.label}
              </Link>
            ))}
            <a href="mailto:hello@xingo.ai" className="text-gray-300 hover:text-paper">
              Contact
            </a>
          </nav>
        </div>
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-gray-700 px-4 py-6 text-xs text-gray-500 sm:px-6">
          <span>
            © {new Date().getFullYear()} {LEGAL_ENTITY} · ABN {LEGAL_ABN}
          </span>
          <span className="flex gap-4">
            <Link href="/terms" className="hover:text-paper">Terms</Link>
            <Link href="/privacy" className="hover:text-paper">Privacy</Link>
            <Link href="/creator-terms" className="hover:text-paper">Creator terms</Link>
          </span>
          <span className="w-full">
            Website design by{" "}
            <a href="https://travis.work" target="_blank" rel="noopener" className="hover:text-paper">
              Travis Weerts Creative
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
