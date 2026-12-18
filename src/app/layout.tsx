import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: { default: "Kyamzz Snippet — Share code, build together", template: "%s | Kyamzz Snippet" },
  description: "Kyamzz Snippet is a community space by Kyamz Devs to discover, save, and share useful code snippets.",
  applicationName: "Kyamzz Snippet"
};

export const viewport: Viewport = { themeColor: "#070707", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="site-shell">
          <header className="topbar"><Navbar /></header>
          <main>{children}</main>
          <footer className="site-footer"><span>© {new Date().getFullYear()} Kyamzz Snippet · by Kyamz Devs</span><span>Made for people who build.</span></footer>
        </div>
      </body>
    </html>
  );
}
