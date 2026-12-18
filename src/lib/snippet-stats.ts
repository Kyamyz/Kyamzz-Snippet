"use client";

function visitorKey() {
  const key = "kyamzz-snippet-visitor";
  let value = localStorage.getItem(key);
  if (!value) {
    value = crypto.randomUUID();
    localStorage.setItem(key, value);
  }
  return value;
}

export async function recordSnippetEvent(snippetId: string, action: "view" | "copy" | "download") {
  try {
    const response = await fetch(`/api/snippets/${encodeURIComponent(snippetId)}/stats`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ action, visitor: visitorKey() })
    });
    return response.ok;
  } catch {
    return false;
  }
}
