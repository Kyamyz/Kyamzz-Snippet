import { notFound } from "next/navigation";
import { ArrowLeft, LockKeyhole, FileCode2 } from "lucide-react";
import Link from "next/link";
import { CopyCodeButton } from "@/components/copy-code-button";
import { DownloadCodeButton } from "@/components/download-code-button";
import { SyntaxCode } from "@/components/syntax-code";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SnippetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // One database request only. Row-level security decides whether this
  // visitor may read the public snippet or their own private snippet.
  const supabase = await createClient();
  const { data: snippet, error } = await supabase
    .from("snippets")
    .select("id,title,description,language,category,code,is_public,created_at,user_id")
    .eq("slug", slug)
    .maybeSingle();

  if (error) console.error("[snippet:detail]", error.code, error.message);
  if (!snippet) notFound();

  const extensions: Record<string, string> = {
    javascript: "js", typescript: "ts", python: "py", html: "html",
    css: "css", json: "json", bash: "sh", sql: "sql", php: "php",
    java: "java", go: "go", rust: "rs", jsx: "jsx", tsx: "tsx",
    yaml: "yml", markdown: "md"
  };
  const extension = extensions[snippet.language.toLowerCase()] || "txt";
  const safeFilename = `${snippet.title.replace(/[^a-z0-9-_]+/gi, "-").replace(/^-|-$/g, "") || "snippet"}.${extension}`;

  return (
    <div className="page-wrap detail-page">
      <Link href="/explore" className="back-link"><ArrowLeft size={14} /> Back to explore</Link>
      <section className="snippet-detail-hero">
        <div className="detail-kicker"><span className="language-pill"><i />{snippet.language}</span>{!snippet.is_public && <span className="private-badge"><LockKeyhole size={13} /> Private</span>}</div>
        <h1 className="page-title">{snippet.title}</h1>
        <p className="page-intro">{snippet.description || "A code snippet shared with the community."}</p>
      </section>
      <section className="code-workspace" aria-label="Snippet source code">
        <div className="code-workspace-top">
          <div className="code-file-label"><span className="code-file-icon"><FileCode2 size={16} /></span><span><strong>{safeFilename}</strong><small>{snippet.language} · {snippet.category}</small></span></div>
          <div className="detail-code-actions"><CopyCodeButton code={snippet.code} /><DownloadCodeButton code={snippet.code} filename={safeFilename} /></div>
        </div>
        <div className="code-workspace-meta"><span><i className="code-live-dot" /> SOURCE CODE</span><span>Displayed as text · Never executed</span></div>
        <SyntaxCode code={snippet.code} language={snippet.language} />
      </section>
      <div className="detail-bottom-meta"><span>Published {new Date(snippet.created_at).toLocaleDateString("en-US", { dateStyle: "long" })}</span><span>KYAMZZ SNIPPET / CODE LIBRARY</span></div>
    </div>
  );
}
