"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GO_API_BASE_URL } from "@/lib/api";

interface ArchiveChromeProps {
  children: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}

const NAV_ITEMS = [
  { href: "/", label: "SHELF" },
  { href: "/catalog", label: "CATALOG" },
  { href: "/recommend", label: "RECOMMEND" },
  { href: "/roadmap", label: "ROADMAP" },
];

export function ArchiveChrome({
  children,
  backHref = "/",
  backLabel = "BACK / 戻る",
}: ArchiveChromeProps) {
  const pathname = usePathname();
  const [goOnline, setGoOnline] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    let active = true;
    fetch(`${GO_API_BASE_URL}/api/health`)
      .then((r) => {
        if (active) setGoOnline(r.ok);
      })
      .catch(() => {
        if (active) setGoOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#1C1C1C] archival-grain text-[#ECEAE4] flex flex-col justify-between">
      {/* Top Bar */}
      <header className="w-full max-w-[1360px] mx-auto px-5 sm:px-10 pt-6 sm:pt-8 pb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
        <Link
          href={backHref}
          className="border border-white/30 px-3 py-1.5 text-[10px] font-mono tracking-[0.14em] uppercase text-[#D8D6D0] hover:border-white hover:text-white transition-colors"
        >
          {backLabel}
        </Link>

        {/* Center Bilingual Emblem */}
        <Link href="/" className="flex items-center gap-2 group">
          <div
            aria-hidden="true"
            className="grid grid-cols-2 gap-[1px] text-[#D95338] font-serif font-bold text-[12px] sm:text-[13px] leading-[1.02] tracking-tighter"
          >
            <span>課</span>
            <span>知</span>
            <span>程</span>
            <span>能</span>
          </div>
          <div className="flex flex-col text-left leading-[1.08] font-sans font-semibold text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#F4F2ED] group-hover:text-white">
            <span>COURSE</span>
            <span>PORTAL</span>
          </div>
        </Link>

        {/* Right Segmented Nav */}
        <nav
          aria-label="Primary sections"
          className="inline-flex border border-white/25 divide-x divide-white/25"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 sm:px-3 py-1 text-[9px] sm:text-[10px] font-mono tracking-[0.12em] uppercase transition-colors ${
                  isActive
                    ? "bg-[#EAE8E3] text-[#1B1B1B] font-semibold"
                    : "text-[#C4C2BC] hover:text-white hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1240px] mx-auto px-5 sm:px-10 py-8 sm:py-10">
        {children}
      </main>

      {/* Bottom Footer */}
      <footer className="w-full max-w-[1360px] mx-auto px-5 sm:px-10 pb-6 pt-4 border-t border-white/10 flex items-center justify-between text-[9px] sm:text-[10px] font-mono tracking-[0.14em] uppercase text-[#9A9892]">
        <span>© ALL RIGHTS RESERVED.</span>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span
              className={`inline-block w-1.5 h-1.5 rounded-full ${
                goOnline ? "bg-emerald-400" : "bg-[#D95338]"
              }`}
            />
            <span>
              {goOnline === null
                ? "GO / CHECKING"
                : goOnline
                ? "GO / ONLINE (:8080)"
                : "GO / OFFLINE"}
            </span>
          </span>
        </div>
      </footer>
    </div>
  );
}
