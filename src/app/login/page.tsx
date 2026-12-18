import Link from "next/link";
import { Github, ShieldCheck, Code2 } from "lucide-react";
import { SignInButton } from "@/components/sign-in-button";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo"><Code2 size={23} /></div>
        <div className="eyebrow">WELCOME TO THE COMMUNITY</div>
        <h1>Sign in to<br /><span>share what you build.</span></h1>
        <p className="auth-copy">Use your GitHub account to publish snippets, save useful code, and manage your profile.</p>
        {params.error && <p className="form-error">GitHub sign-in could not be completed. Please try again.</p>}
        <SignInButton />
        <div className="auth-divider"><span>GITHUB ONLY</span></div>
        <p className="auth-note"><ShieldCheck size={15} /> We only use GitHub for authentication. Your code stays yours.</p>
        <Link href="/" className="back-link">← Back to home</Link>
      </div>
    </div>
  );
}