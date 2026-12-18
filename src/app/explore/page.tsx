import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Explore snippets" };
const categories = ["All", "JavaScript", "TypeScript", "Python", "React", "Next.js", "CSS", "Node.js", "SQL"];

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string; language?: string }> }) {
  const params = await searchParams;
  let snippets: { id: string; title: string; description: string | null; language: string; slug: string; created_at: string }[] = [];
  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      const supabase = await createClient();
      let query = supabase.from("snippets").select("id,title,description,language,slug,created_at").eq("visibility", "public").order("created_at", { ascending: false }).limit(60);
      if (params.q) query = query.or(`title.ilike.%${params.q.replace(/[,%()]/g, "")}%,description.ilike.%${params.q.replace(/[,%()]/g, "")}%`);
      if (params.language && params.language !== "All") query = query.ilike("language", params.language);
      const { data } = await query;
      snippets = data ?? [];
    }
  } catch { /* Show the empty state until Supabase is configured. */ }

  return <div className="page-wrap explore-page">
    <div className="eyebrow">DISCOVER SOMETHING USEFUL</div><h1 className="page-title">Explore <span>snippets.</span></h1>
    <p className="page-intro">Find small pieces of code that make your next project easier.</p>
    <form action="/explore" className="explore-search"><Search size={18} /><input name="q" defaultValue={params.q} placeholder="Search by title or description..." /><button>Search</button></form>
    <div className="category-row">{categories.map((category) => <Link key={category} href={category === "All" ? "/explore" : `/explore?language=${encodeURIComponent(category)}`} className={(!params.language && category === "All") || params.language?.toLowerCase() === category.toLowerCase() ? "category-chip selected" : "category-chip"}>{category}</Link>)}</div>
    <div className="explore-results">{snippets.length ? snippets.map((s) => <Link href={`/snippet/${s.slug}`} className="explore-item" key={s.id}><div><span className="language-pill"><i />{s.language}</span><h3>{s.title}</h3><p>{s.description || "No description provided."}</p></div><ArrowUpRight size={18} /></Link>) : <div className="empty-state">No snippets found yet. Once the database is connected, public snippets will appear here.</div>}</div>
  </div>;
}