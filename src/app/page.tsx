import Link from "next/link";
import { ArrowUpRight, Code2, Copy, Search, Sparkles, Terminal } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type Snippet = { id: string; title: string; description: string | null; language: string; code: string; slug: string; created_at: string; profiles?: { username: string | null; avatar_url: string | null } | null };

async function getSnippets(): Promise<Snippet[]> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return [];
    const supabase = await createClient();
    const { data, error } = await supabase.from("snippets").select("id,title,description,language,slug,created_at,profiles(username,avatar_url)").eq("visibility", "public").order("created_at", { ascending: false }).limit(6);
    if (error) return [];
    return (data as unknown as Snippet[]) ?? [];
  } catch { return []; }
}

function SnippetCard({ snippet }: { snippet: Snippet }) {
  return (
    <article className="snippet-card">
      <div className="snippet-card-top"><span className="language-pill"><i />{snippet.language}</span><span className="card-date">{new Date(snippet.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></div>
      <Link href={`/snippet/${snippet.slug}`} className="snippet-title">{snippet.title}<ArrowUpRight size={16} /></Link>
      <p className="snippet-description">{snippet.description || "A code snippet shared with the community."}</p>
      <div className="snippet-card-bottom"><span className="author"><span className="avatar">{(snippet.profiles?.username || "K").slice(0,1).toUpperCase()}</span>@{snippet.profiles?.username || "community"}</span><span className="card-open">View snippet <ArrowUpRight size={13} /></span></div>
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
        
      </section>

      <section className="section-heading"><div><div className="eyebrow">THE COMMUNITY FEED</div><h2>Fresh snippets<span>.</span></h2><p>Small pieces of code. Big time savers.</p></div><Link href="/explore" className="text-link">Explore all <ArrowUpRight size={16} /></Link></section>
      <section className="snippet-grid">{snippets.length ? snippets.map((snippet) => <SnippetCard key={snippet.id} snippet={snippet} />) : <div className="empty-state">No public snippets yet. Be the first to publish a useful snippet.</div>}</section>
      <section className="bottom-cta"><div className="cta-icon"><Code2 size={22} /></div><div><h3>Have a useful snippet?</h3><p>Share it with the community in seconds.</p></div><Link href="/login" className="cta-button">Start sharing <ArrowUpRight size={16} /></Link></section>
    </div>
  );
}