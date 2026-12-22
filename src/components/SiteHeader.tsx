"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/verify", label: "Verify Credential" },
  { href: "/admin", label: "Issuer Admin" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {/* Explicit independent prototype disclaimer bar */}
      <div className="border-b border-[#eedca8] bg-[#fdf6e2] px-4 py-1.5 text-center text-xs font-medium text-[#5c3d00]">
        Independent assessment prototype using fictional demo records — not connected to Cynbit&apos;s internal database.
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-lg text-ink transition-opacity hover:opacity-85"
          aria-label="Cynbit Verify Prototype Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-bold tracking-tight text-ink">
              Cynbit <span className="text-brand">Verify</span>
            </span>
            <span className="text-[11px] font-medium text-ink-muted">
              Credential Prototype
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={link.href === "/admin" ? false : undefined}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-soft text-brand font-semibold"
                    : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/verify"
            className="ml-2 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Check ID
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-white text-ink transition-colors hover:bg-surface-muted md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      </header>

      {/* Mobile navigation drawer rendered outside <header> so backdrop-blur cannot trap fixed positioning */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex h-dvh flex-col bg-white md:hidden"
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border-subtle px-4">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              Cynbit Verify
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle text-ink hover:bg-surface-muted"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile navigation links" className="flex-1 overflow-y-auto px-4 py-6">
            <ul className="space-y-2">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={link.href === "/admin" ? false : undefined}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`block rounded-2xl px-4 py-3.5 text-base font-semibold transition-colors ${
                        isActive
                          ? "bg-brand-soft text-brand"
                          : "text-ink hover:bg-surface-muted"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-8 rounded-2xl border border-[#eedca8] bg-[#fdf6e2] p-4 text-xs leading-relaxed text-[#5c3d00]">
              Independent assessment prototype using fictional demonstration records. Cannot verify real Cynbit-issued certificates.
            </p>
          </nav>
        </div>
      )}
    </>
  );
}
