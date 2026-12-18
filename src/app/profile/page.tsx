import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Your profile" };

export default async function ProfilePage() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");
    const { data: profile } = await supabase.from("profiles").select("username,display_name,avatar_url,bio,created_at").eq("id", user.id).maybeSingle();
    const { data: snippets } = await supabase.from("snippets").select("id,title,slug,language,visibility,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
    const username = profile?.username || user.user_metadata?.user_name || "developer";
    return <div className="page-wrap profile-page">
      <div className="eyebrow">YOUR SPACE</div><h1 className="page-title">Your <span>profile.</span></h1>
      <section className="profile-card"><div className="profile-avatar">{(username as string).slice(0,1).toUpperCase()}</div><div><h2>{profile?.display_name || username}</h2><p>@{username}</p><span>{profile?.bio || "Building and sharing useful things."}</span></div></section>
      <div className="section-heading profile-list-heading"><div><h2>Your snippets<span>.</span></h2><p>{snippets?.length ?? 0} published or saved drafts</p></div><Link href="/create" className="text-link">New snippet +</Link></div>
      <div className="explore-results">{snippets?.length ? snippets.map((s) => <Link href={`/snippet/${s.slug}`} className="explore-item" key={s.id}><div><span className="language-pill"><i />{s.language} · {s.visibility}</span><h3>{s.title}</h3><p>{new Date(s.created_at).toLocaleDateString()}</p></div></Link>) : <div className="empty-state">You haven't published any snippets yet.</div>}</div>
    </div>;
  } catch { redirect("/login"); }
}