import React from "react";

function safeWebUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch { return null; }
}

function inline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\x60[^\x60]+\x60|\[[^\]]+\]\([^)]+\))/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const at = match.index ?? 0;
    if (at > cursor) parts.push(text.slice(cursor, at));
    const value = match[0];
    if (value.startsWith("**")) parts.push(<strong key={at}>{value.slice(2, -2)}</strong>);
    else if (value.startsWith("*")) parts.push(<em key={at}>{value.slice(1, -1)}</em>);
    else if (value.startsWith("`")) parts.push(<code key={at}>{value.slice(1, -1)}</code>);
    else {
      const parsed = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(value);
      const href = parsed ? safeWebUrl(parsed[2]) : null;
      parts.push(href ? <a key={at} href={href} target="_blank" rel="noopener noreferrer">{parsed![1]}</a> : parsed?.[1] ?? value);
    }
    cursor = at + value.length;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

export function ReadmeContent({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let code: string[] = [];
  let fenced = false;
  let codeLanguage = "";
  const flushParagraph = () => {
    if (paragraph.length) { blocks.push(<p key={blocks.length}>{inline(paragraph.join(" "))}</p>); paragraph = []; }
  };
  const flushList = () => {
    if (list.length) { blocks.push(<ul key={blocks.length}>{list.map((item, i) => <li key={i}>{inline(item)}</li>)}</ul>); list = []; }
  };
  lines.forEach((line) => {
    if (line.trim().startsWith("```")) {
      flushParagraph(); flushList();
      if (fenced) blocks.push(<pre key={blocks.length} className="readme-fence"><code>{code.join("\n")}</code></pre>);
      else codeLanguage = line.trim().slice(3).trim();
      fenced = !fenced; code = []; return;
    }
    if (fenced) { code.push(line); return; }
    const image = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/.exec(line.trim());
    if (image) {
      flushParagraph(); flushList();
      const src = safeWebUrl(image[2]);
      if (src) blocks.push(<figure className="readme-image" key={blocks.length}><img src={src} alt={image[1] || "Snippet image"} loading="lazy" referrerPolicy="no-referrer" /><figcaption>{image[1] || "Image preview"}</figcaption></figure>);
      return;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flushParagraph(); flushList();
      const content = inline(heading[2]); const key = blocks.length;
      if (heading[1].length === 1) blocks.push(<h2 key={key}>{content}</h2>);
      else if (heading[1].length === 2) blocks.push(<h3 key={key}>{content}</h3>);
      else blocks.push(<h4 key={key}>{content}</h4>);
      return;
    }
    if (/^\s*[-*+]\s+/.test(line)) { flushParagraph(); list.push(line.replace(/^\s*[-*+]\s+/, "")); return; }
    if (!line.trim()) { flushParagraph(); flushList(); return; }
    flushList(); paragraph.push(line.trim());
  });
  flushParagraph(); flushList();
  if (fenced && code.length) blocks.push(<pre key={blocks.length} className="readme-fence"><code>{code.join("\n")}</code></pre>);
  return <div className="readme-content">{blocks}</div>;
}
