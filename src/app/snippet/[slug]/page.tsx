import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LockKeyhole, FileCode2, Eye, Copy, Download, CalendarDays, UserRound } from "lucide-react";
import { CopyCodeButton } from "@/components/copy-code-button";
import { DownloadCodeButton } from "@/components/download-code-button";
import { SyntaxCode } from "@/components/syntax-code";
import { ReadmeContent } from "@/components/readme-content";
import { createClient } from "@/lib/supabase/server";
import { SnippetViewTracker } from "@/components/snippet-view-tracker";

export const dynamic="force-dynamic";
export default async function SnippetPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const supabase=await createClient();
 const {data:snippet,error}=await supabase.from("snippets").select("*").eq("slug",slug).maybeSingle();
 if(error)console.error("[snippet:detail]",error.code,error.message);if(!snippet)notFound();
 const [{data:profile},{data:{user}}]=await Promise.all([
  supabase.from("profiles").select("username,display_name,avatar_url").eq("id",snippet.user_id).maybeSingle(),
  supabase.auth.getUser()
 ]);
 const isPublic=snippet.visibility==="public"||snippet.is_public===true;
 const canSeePrivate=user?.id===snippet.user_id;
 if(!isPublic&&!canSeePrivate)notFound();
 const extensions:Record<string,string>={javascript:"js",typescript:"ts",python:"py",html:"html",css:"css",json:"json",bash:"sh",sql:"sql",php:"php",java:"java",go:"go",rust:"rs",jsx:"jsx",tsx:"tsx",yaml:"yml",markdown:"md"};
 const extension=extensions[snippet.language.toLowerCase()]||"txt";
 const safeFilename=`${snippet.title.replace(/[^a-z0-9-_]+/gi,"-").replace(/^-|-$/g,"")||"snippet"}.${extension}`;
 const uploader=profile?.display_name||profile?.username||"Community developer";
 const stats=[{label:"Views",value:snippet.view_count??0,Icon:Eye},{label:"Copies",value:snippet.copy_count??0,Icon:Copy},{label:"Downloads",value:snippet.download_count??0,Icon:Download}];
 return <div className="page-wrap detail-page premium-detail-page">
  <SnippetViewTracker snippetId={snippet.id}/>
  <Link href="/explore" className="back-link"><ArrowLeft size={14}/> Back to explore</Link>
  <section className="snippet-detail-hero">
   <div className="detail-kicker"><span className="language-pill"><i/>{snippet.language}</span><span className="detail-category">{snippet.category}</span>{!isPublic&&<span className="private-badge"><LockKeyhole size={13}/> Private</span>}</div>
   <h1 className="page-title">{snippet.title}</h1><p className="page-intro">{snippet.description||"A useful piece of code, shared with the community."}</p>
   <div className="snippet-author-row"><Link href={profile?.username?`/user/${encodeURIComponent(profile.username)}`:"/explore"} className="snippet-uploader"><span className="uploader-avatar">{profile?.avatar_url?<img src={profile.avatar_url} alt="" referrerPolicy="no-referrer"/>:uploader.slice(0,1).toUpperCase()}</span><span><small>UPLOADED BY</small><strong>{uploader}</strong><em>@{profile?.username||"developer"} · View profile <ArrowLeft size={11}/></em></span></Link><span className="snippet-date"><CalendarDays size={13}/>{new Date(snippet.created_at).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</span></div>
  </section>
  {snippet.preview_image_url&&<section className="snippet-preview-media"><div className="section-mini-heading">PREVIEW</div><a href={snippet.preview_image_url} target="_blank" rel="noopener noreferrer"><img src={snippet.preview_image_url} alt={`${snippet.title} preview`} loading="lazy" referrerPolicy="no-referrer"/></a></section>}
  <section className="snippet-stats-grid" aria-label="Snippet statistics">{stats.map(({label,value,Icon})=><div className="snippet-stat-card" key={label}><span className="snippet-stat-icon"><Icon size={16}/></span><strong>{Number(value).toLocaleString("en-US")}</strong><small>{label}</small></div>)}</section>
  <section className="code-workspace" aria-label="Snippet source code">
   <div className="code-workspace-top"><div className="code-file-label"><span className="code-file-icon"><FileCode2 size={16}/></span><span><strong>{safeFilename}</strong><small>{snippet.language} · {snippet.category}</small></span></div><div className="detail-code-actions"><CopyCodeButton code={snippet.code} snippetId={snippet.id}/><DownloadCodeButton code={snippet.code} filename={safeFilename} snippetId={snippet.id}/></div></div>
   <div className="code-workspace-meta"><span><i className="code-live-dot"/> SOURCE CODE</span><span>Escaped text · Never executed</span></div>
   <SyntaxCode code={snippet.code} language={snippet.language}/>
  </section>
  {snippet.readme_md&&<section className="snippet-readme"><div className="readme-heading"><span className="code-file-icon"><FileCode2 size={16}/></span><div><strong>README.md</strong><small>Documentation & usage guide</small></div></div><ReadmeContent markdown={snippet.readme_md}/></section>}
  <div className="detail-bottom-meta"><span>Shared with the Kyamzz developer community</span><span>KYAMZZ SNIPPET / CODE LIBRARY</span></div>
 </div>;
}