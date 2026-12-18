import Link from "next/link";
import { ArrowUpRight, Code2, Copy, Search, Sparkles, Terminal } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type Snippet = { id: string; title: string; description: string | null; language: string; code: string; slug: string; created_at: string; profiles?: { username: string | null; avatar_url: string | null } | null };

const samples: Snippet[] = [
  { id: "sample-1", title: "Debounce function", description: "A tiny utility to keep search input smooth.", language: "typescript", code: "export function debounce<T extends (...args: never[]) => void>(fn: T, delay = 300) {\n  let timer: ReturnType<typeof setTimeout>;\n  return (...args: Parameters<T>) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n}", slug: "debounce-function", created_at: new Date().toISOString(), profiles: { username: "kyamzz", avatar_url: null } },
  { id: "sample-2", title: "Fetch with timeout", description: "A reusable fetch helper with AbortController.", language: "javascript", code: "export async function fetchWithTimeout(url, ms = 5000) {\n  const controller = new AbortController();\n  const timeout = setTimeout(() => controller.abort(), ms);\n  try {\n    return await fetch(url, { signal: controller.signal });\n  } finally {\n    clearTimeout(timeout);\n  }\n}", slug: "fetch-with-timeout", created_at: new Date().toISOString(), profiles: { username: "devnotes", avatar_url: null } },
  { id: "sample-3", title: "Centered layout", description: "A flexible CSS grid pattern for app shells.", language: "css", code: ".app-shell {\n  min-height: 100svh;\n  display: grid;\n  grid-template-rows: auto 1fr auto;\n}\n\n.container {\n  width: min(100% - 2rem, 72rem);\n  margin-inline: auto;\n}", slug: "centered-layout", created_at: new Date().toISOString(), profiles: { username: "pixelcraft", avatar_url: null } }
];

async function getSnippets(): Promise<Snippet[]> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return samples;
    const supabase = await createClient();
    const { data, error } = await supabase.from("snippets").select("id,title,description,language,code,slug,created_at,profiles(username,avatar_url)").eq("visibility", "public").order("created_at", { ascending: false }).limit(6);
    if (error) return samples;
    return (data as unknown as Snippet[]) ?? [];
  } catch { return samples; }
}

function CodeCard({ snippet }: { snippet: Snippet }) {
  return (
    <article className="snippet-card">
      <div className="snippet-card-top"><span className="language-pill"><i />{snippet.language}</span><span className="card-date">{new Date(snippet.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></div>
      <Link href={`/snippet/${snippet.slug}`} className="snippet-title">{snippet.title}<ArrowUpRight size={16} /></Link>
      <p className="snippet-description">{snippet.description || "A code snippet shared with the community."}</p>
      <pre className="code-preview"><code>{snippet.code.slice(0, 420)}</code></pre>
      <div className="snippet-card-bottom"><span className="author"><span className="avatar">{(snippet.profiles?.username || "K").slice(0,1).toUpperCase()}</span>@{snippet.profiles?.username || "community"}</span><span className="copy-hint"><Copy size={13} /> Code preview</span></div>
    </article>
  );
}

export default async function Home() {
  const snippets = await getSnippets();
  return (
    <div className="page-wrap">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR DEVELOPER NOTEBOOK, OPEN TO EVERYONE</div>
          <h1>Good code deserves<br /><span>a place to be shared.</span></h1>
          <p className="hero-subtitle">Save the little things you build. Discover useful snippets from developers around the world.</p>
          <form action="/explore" className="hero-search"><Search size={19} /><input name="q" placeholder="Search snippets, languages, or ideas..." aria-label="Search snippets" /><button type="submit">Explore <ArrowUpRight size={15} /></button></form>
          <div className="hero-meta"><span><i className="status-dot" /> A home for useful code</span><span>Free to explore · GitHub sign-in</span></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orb orb-one" /><div className="orb orb-two" /><div className="hero-code-window"><div className="window-dots"><i /><i /><i /><span>snippet.ts</span></div><pre><code><span className="code-purple">const</span> <span className="code-blue">share</span> = <span className="code-purple">async</span> () =&gt; {"{"}{'\n'}  <span className="code-purple">return</span> {"{"}{'\n'}    ideas: <span className="code-green">"open"</span>,{'\n'}    code: <span className="code-green">"together"</span>{'\n'}  {"}"};{'\n'}{"}"};</code></pre><div className="window-foot"><span><Terminal size={13} /> TypeScript</span><span>01 / 03</span></div></div></div>
      </section>

      <section className="section-heading"><div><div className="eyebrow">THE COMMUNITY FEED</div><h2>Fresh snippets<span>.</span></h2><p>Small pieces of code. Big time savers.</p></div><Link href="/explore" className="text-link">Explore all <ArrowUpRight size={16} /></Link></section>
      <section className="snippet-grid">{snippets.length ? snippets.map((snippet) => <CodeCard key={snippet.id} snippet={snippet} />) : <div className="empty-state">No public snippets yet. Be the first to share something useful.</div>}</section>
      <section className="bottom-cta"><div className="cta-icon"><Code2 size={22} /></div><div><h3>Have a useful snippet?</h3><p>Share it with the community in seconds.</p></div><Link href="/login" className="cta-button">Start sharing <ArrowUpRight size={16} /></Link></section>
    </div>
  );
}