import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: { default: "Kyamzz Snippet — Share code, build together", template: "%s | Kyamzz Snippet" },
  description: "A calm, fast place to save and share code snippets.",
  applicationName: "Kyamzz Snippet"
};

export const viewport: Viewport = { themeColor: "#090b10", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  let signedIn = false;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  } catch {
    // The public pages remain usable before environment variables are configured.
  }

  return (
    <html lang="en">
      <body>
        <div className="site-shell">
          <header className="topbar"><Navbar signedIn={signedIn} /></header>
          <main>{children}</main>
          <footer className="site-footer"><span>© {new Date().getFullYear()} Kyamzz Snippet</span><span>Made for people who build.</span></footer>
        </div>
      </body>
    </html>
  );
}