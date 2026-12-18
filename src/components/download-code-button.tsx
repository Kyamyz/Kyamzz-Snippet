"use client";

import { Download } from "lucide-react";

export function DownloadCodeButton({ code, filename }: { code: string; filename: string }) {
  function download() {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return <button type="button" className="copy-code-button" onClick={download}>
    <Download size={14} /> Download
  </button>;
}
