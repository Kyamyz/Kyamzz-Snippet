"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { recordSnippetEvent } from "@/lib/snippet-stats";
export function CopyCodeButton({ code, snippetId }: { code: string; snippetId: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      void recordSnippetEvent(snippetId, "copy");
      window.setTimeout(() => setCopied(false), 1500);
    } catch { setCopied(false); }
  }
  return <button type="button" className="copy-code-button" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy code"}</button>;
}
