import { notFound } from "next/navigation";
import { ArrowLeft, Copy, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { CopyCodeButton } from "@/components/copy-code-button";
import { createClient } from "@/lib/supabase/server";

export default async function SnippetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let snippet: { id: string; title: string; description: string | null; language: string; category: string; code: string; visibility: string; created_at: string; user_id: string } | null = null;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase.from("snippets").select("id,title,description,language,category,code,visibility,created_at,user_id").eq("slug", slug).maybeSingle();
    if (data && (data.visibility === "public" || user?.id === data.user_id)) snippet = data;
  } catch { /* Not configured or not signed in. */ }
  if (!snippet) notFound();

  return <div className="page-wrap detail-page">
    <Link href="/explore" className="back-link"><ArrowLeft size={14} /> Back to explore</Link>
    <div className="detail-heading"><div><span className="language-pill"><i />{snippet.language}</span><h1 className="page-title">{snippet.title}</h1><p className="page-intro">{snippet.description || "A code snippet shared with the community."}</p></div>{snippet.visibility === "private" && <span className="private-badge"><LockKeyhole size={13} /> Private</span>}</div>
    <div className="detail-code-head"><span>{snippet.language}</span><span className="detail-code-actions">Plain text preview · not executed <CopyCodeButton code={snippet.code} /></span></div>
    <pre className="detail-code"><code>{snippet.code}</code></pre>
    <p className="detail-footnote">Shared on {new Date(snippet.created_at).toLocaleDateString("en-US", { dateStyle: "long" })}. User-submitted code is always rendered as escaped text.</p>
  </div>;
}