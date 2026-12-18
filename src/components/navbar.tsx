"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Code2, Compass, House, Plus, UserRound } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", icon: House },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/create", label: "Create", icon: Plus, featured: true },
  { href: "/profile", label: "Profile", icon: UserRound }
];

export function Navbar({ signedIn = false }: { signedIn?: boolean }) {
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
          const locked = (href === "/create" || href === "/profile") && !signedIn;
          return (
            <Link key={href} href={locked ? "/login" : href} className={`dock-tab ${active ? "active" : ""} ${featured ? "dock-create" : ""}`} aria-label={label}>
              <span className="dock-icon"><Icon size={featured ? 23 : 19} strokeWidth={1.8} /></span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="nav-spacer" />
    </>
  );
}