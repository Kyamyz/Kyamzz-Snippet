import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Code2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function PublicUserPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles")
    .select("id,username,display_name,avatar_url,bio,created_at")
    .ilike("username", username).maybeSingle();
  if (!profile) notFound();

  const { data: snippets } = await supabase.from("snippets")
    .select("id,title,slug,description,language,category,created_at,visibility,is_public")
    .eq("user_id", profile.id).order("created_at", { ascending: false }).limit(60);
  const publicSnippets = (snippets ?? []).filter((item) => item.visibility === "public" || item.is_public === true);
  const label = profile.display_name || profile.username || "Developer";
  return <div className="page-wrap public-profile-page">
    <div className="eyebrow">COMMUNITY MEMBER</div>
    <section className="public-profile-hero">
      <div className="public-avatar">{profile.avatar_url ? <img src={profile.avatar_url} alt="" referrerPolicy="no-referrer" /> : label.slice(0,1).toUpperCase()}</div>
      <div className="public-profile-copy"><span className="profile-handle">@{profile.username}</span><h1 className="page-title">{label}</h1><p>{profile.bio || "Building and sharing useful things."}</p><small>Member since {new Date(profile.created_at).toLocaleDateString("en-US",{month:"long",year:"numeric"})}</small></div>
    </section>
    <div className="section-heading"><div><div className="eyebrow">PUBLIC LIBRARY</div><h2>Shared snippets<span>.</span></h2><p>{publicSnippets.length} public {publicSnippets.length === 1 ? "snippet" : "snippets"}</p></div></div>
    <div className="explore-results">{publicSnippets.length ? publicSnippets.map((item) => <Link className="explore-item" href={`/snippet/${item.slug}`} key={item.id}><div><span className="language-pill"><i />{item.language}</span><h3>{item.title}</h3><p>{item.description || "No description provided."}</p></div><ArrowUpRight size={18}/></Link>) : <div className="empty-state"><Code2 size={22}/>No public snippets shared yet.</div>}</div>
    <Link className="profile-back-link" href="/explore">Explore the community</Link>
  </div>;
}
