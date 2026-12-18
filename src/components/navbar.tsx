"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

  return (
    <>
      <Link href="/" className="brand" aria-label="Kyamzz Snippet home">
        <span className="brand-mark"><Code2 size={19} /></span>
        <span>Kyamzz<span className="brand-light">Snippet</span></span>
      </Link>
      <nav className="glass-dock" aria-label="Main navigation">
        <span className="dock-glow" aria-hidden="true" />
        {tabs.map(({ href, label, icon: Icon, featured }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} prefetch className={`dock-tab ${active ? "active" : ""} ${featured ? "dock-create" : ""}`} aria-label={label} aria-current={active ? "page" : undefined}>
              <span className="dock-icon"><Icon size={featured ? 24 : 19} strokeWidth={1.8} /></span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="nav-spacer" />
    </>
  );
}
