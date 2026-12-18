"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, LoaderCircle } from "lucide-react";

const languages = ["javascript", "typescript", "python", "html", "css", "json", "bash", "sql", "php", "java", "go", "rust", "other"];

export function CreateSnippetForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", language: "typescript", category: "Development", code: "", visibility: "public" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/snippets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save snippet.");
      router.push(`/snippet/${result.snippet.slug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return <form className="snippet-form" onSubmit={submit}>
    <div className="form-grid">
      <label>Snippet title<input required maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Debounce function" /></label>
      <label>Language<select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>{languages.map((language) => <option key={language}>{language}</option>)}</select></label>
    </div>
    <label>Description <span className="field-muted">(optional)</span><textarea maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What does this snippet do?" rows={3} /></label>
    <label>Code<textarea className="code-input" required maxLength={100000} spellCheck={false} autoCapitalize="off" autoCorrect="off" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="// Paste your code here..." rows={15} /></label>
    <div className="form-grid">
      <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["Development","Frontend","Backend","Database","DevOps","Tools","Other"].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>Visibility<select value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}><option value="public">Public — anyone can view</option><option value="private">Private — only you can view</option></select></label>
    </div>
    {error && <p className="form-error">{error}</p>}
    <div className="form-actions"><span className="form-footnote">Code is displayed as text and is never executed.</span><button className="save-button" disabled={busy}>{busy ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}{busy ? "Saving..." : "Publish snippet"}</button></div>
  </form>;
}