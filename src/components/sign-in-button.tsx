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
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: { redirectTo: `${window.location.origin}/auth/callback` }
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