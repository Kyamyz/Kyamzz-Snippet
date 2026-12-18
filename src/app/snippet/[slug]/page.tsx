import { notFound } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { CopyCodeButton } from "@/components/copy-code-button";
import { DownloadCodeButton } from "@/components/download-code-button";
import { SyntaxCode } from "@/components/syntax-code";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SnippetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let snippet: { id: string; title: string; description: string | null; language: string; category: string; code: string; is_public: boolean; created_at: string; user_id: string } | null = null;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from("snippets").select("id,title,description,language,category,code,is_public,created_at,user_id").eq("slug", slug).maybeSingle();
    if (error) console.error("[snippet:detail] Supabase query failed:", error.code, error.message);
    if (data && (data.is_public === true || user?.id === data.user_id)) snippet = data;
  } catch (error) {
    console.error("[snippet:detail] Failed to load snippet:", error);
  }
  if (!snippet) notFound();

  const fileExtension: Record<string, string> = { javascript: "js", typescript: "ts", python: "py", html: "html", css: "css", json: "json", bash: "sh", sql: "sql", php: "php", java: "java", go: "go", rust: "rs" };
  const extension = fileExtension[snippet.language.toLowerCase()] || "txt";
  const safeFilename = `${snippet.title.replace(/[^a-z0-9-_]+/gi, "-").replace(/^-|-$/g, "") || "snippet"}.${extension}`;

  return <div className="page-wrap detail-page">
    <Link href="/explore" className="back-link"><ArrowLeft size={14} /> Back to explore</Link>
    <div className="detail-heading"><div><span className="language-pill"><i />{snippet.language}</span><h1 className="page-title">{snippet.title}</h1><p className="page-intro">{snippet.description || "A code snippet shared with the community."}</p></div>{!snippet.is_public && <span className="private-badge"><LockKeyhole size={13} /> Private</span>}</div>
    <div className="detail-code-head"><span>{snippet.language} · {snippet.category}</span><span className="detail-code-actions"><span className="code-safe-label">SOURCE · NOT EXECUTED</span><CopyCodeButton code={snippet.code} /><DownloadCodeButton code={snippet.code} filename={safeFilename} /></span></div>
    <SyntaxCode code={snippet.code} language={snippet.language} />
    <p className="detail-footnote">Shared on {new Date(snippet.created_at).toLocaleDateString("en-US", { dateStyle: "long" })}. User-submitted code is always rendered as escaped text.</p>
  </div>;
}
