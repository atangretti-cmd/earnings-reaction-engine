"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV_ITEMS } from "./navItems";
import { DemoDataBadge } from "@/components/ui/Badge";

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-0.5 px-2">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-series-1/15 text-series-1"
                : "text-ink-secondary hover:bg-surface-raised hover:text-ink-primary"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-hairline bg-page md:flex">
        <Link href="/" className="block border-b border-hairline px-4 py-4">
          <div className="text-sm font-bold tracking-wide text-ink-primary">EARNINGS REACTION ENGINE</div>
          <div className="mt-0.5 text-[11px] text-ink-muted">Historical Earnings Event Analytics</div>
        </Link>
        <div className="flex-1 overflow-y-auto py-3">
          <NavLinks />
        </div>
        <div className="border-t border-hairline p-3">
          <DemoDataBadge />
        </div>
      </aside>

      {/* Mobile top bar + drawer */}
      <div className="flex items-center justify-between border-b border-hairline bg-page px-4 py-3 md:hidden">
        <Link href="/">
          <div className="text-sm font-bold tracking-wide text-ink-primary">EARNINGS REACTION ENGINE</div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-md border border-hairline p-2 text-ink-secondary"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col bg-page">
            <div className="flex items-center justify-between border-b border-hairline px-4 py-4">
              <div className="text-sm font-bold text-ink-primary">EARNINGS REACTION ENGINE</div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close"
                className="text-ink-muted"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3">
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </div>
            <div className="border-t border-hairline p-3">
              <DemoDataBadge />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
