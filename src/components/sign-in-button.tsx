"use client";

import { useState } from "react";
import { Github, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

export function SignInButton({ compact = false }: { compact?: boolean }) {
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setLoading(true);
    try {
      const supabase = createClient();
      // Keep local development on localhost, but always return production users
      // to the canonical custom domain after GitHub authentication.
      const redirectBase =
        window.location.hostname === "localhost"
          ? window.location.origin
          : (process.env.NEXT_PUBLIC_SITE_URL || "https://kyamz.roxylabs.my.id").replace(/\/$/, "");

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: { redirectTo: `${redirectBase}/auth/callback` }
      });
      if (error) throw error;
    } catch (error) {
      console.error(error);
      alert("Login GitHub belum bisa digunakan. Periksa konfigurasi Supabase terlebih dahulu.");
      setLoading(false);
    }
  }

  return (
    <button className={compact ? "github-button compact" : "github-button"} onClick={signIn} disabled={loading} type="button">
      {loading ? <LoaderCircle size={17} className="spin" /> : <Github size={17} />}
      <span>{loading ? "Menghubungkan..." : "Continue with GitHub"}</span>
    </button>
  );
}
