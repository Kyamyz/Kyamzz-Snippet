"use client";
import { useState } from "react";
import { Check, Download } from "lucide-react";
import { recordSnippetEvent } from "@/lib/snippet-stats";
export function DownloadCodeButton({ code, filename, snippetId }: { code: string; filename: string; snippetId: string }) {
  const [downloaded, setDownloaded] = useState(false);
  function download() {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = filename;
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloaded(true); void recordSnippetEvent(snippetId, "download");
    window.setTimeout(() => setDownloaded(false), 1500);
  }
  return <button type="button" className="copy-code-button" onClick={download}>{downloaded ? <Check size={14} /> : <Download size={14} />}{downloaded ? "Downloaded" : "Download"}</button>;
}
