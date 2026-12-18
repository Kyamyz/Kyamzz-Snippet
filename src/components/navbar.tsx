"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CSSProperties } from "react";
import { Code2, Compass, House, Plus, UserRound, Info } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", icon: House },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/create", label: "Create", icon: Plus, featured: true },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/about", label: "About", icon: Info }
];

export function Navbar() {
  const pathname = usePathname();
  const activeIndex = Math.max(0, tabs.findIndex(({ href }) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/")
  ));

  return (
    <>
      <Link href="/" className="brand" aria-label="Kyamzz Snippet home">
        <span className="brand-mark"><Code2 size={19} strokeWidth={1.8} /></span>
        <span>Kyamzz<span className="brand-light">Snippet</span></span>
      </Link>
      <nav
        className="glass-dock"
        aria-label="Main navigation"
        style={{ "--active-index": activeIndex } as CSSProperties}
      >
        <span className="dock-reflection" aria-hidden="true" />
        <span className="dock-active-indicator" aria-hidden="true" />
        {tabs.map(({ href, label, icon: Icon, featured }, index) => {
          const active = index === activeIndex;
          return (
            <Link
              key={href}
              href={href}
              prefetch
              className={`dock-tab ${active ? "active" : ""} ${featured ? "dock-create" : ""}`}
              aria-label={label}
              aria-current={active ? "page" : undefined}
            >
              <span className="dock-icon"><Icon size={featured ? 25 : 20} strokeWidth={featured ? 2 : 1.75} /></span>
              <span className="dock-label">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="nav-spacer" />
    </>
  );
}
