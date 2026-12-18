import React from "react";

type Token = { value: string; kind: string };

const keywordMap: Record<string, string> = {
  javascript: "const let var function return if else for while class new async await import from export default try catch throw true false null undefined",
  typescript: "const let var function return if else for while class new async await import from export default try catch throw true false null undefined interface type extends implements",
  python: "def return if elif else for while class import from as try except raise with lambda True False None async await pass",
  java: "public private protected static final void int long double boolean class new return if else for while try catch throw import package",
  go: "package import func var const return if else for range go defer struct interface type nil true false",
  rust: "fn let mut pub use mod struct enum impl trait match if else for while loop return self Self async await",
  sql: "select from where insert into values update set delete create table alter drop join left right inner on as and or not null primary key foreign references order by group having limit",
  bash: "if then else fi for in do done function export local echo cd mkdir rm cp mv cat grep",
  php: "function return if else foreach as echo class public private static new null true false"
};

function tokenize(code: string, language: string): Token[] {
  const keywords = new Set((keywordMap[language.toLowerCase()] || keywordMap.javascript).split(/\s+/));
  const pattern = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|\x60(?:\\.|[^\x60])*\x60|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*\b)/g;
  const tokens: Token[] = [];
  let cursor = 0;
  for (const match of code.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > cursor) tokens.push({ value: code.slice(cursor, index), kind: "plain" });
    const value = match[0];
    let kind = "plain";
    if (/^(\/\/|\/\*|#)/.test(value)) kind = "comment";
    else if (/^['"\x60]/.test(value)) kind = "string";
    else if (/^\d/.test(value)) kind = "number";
    else if (keywords.has(value)) kind = "keyword";
    else if (/^[A-Za-z_$][\w$]*$/.test(value) && code.slice(index + value.length).match(/^\s*\(/)) kind = "function";
    tokens.push({ value, kind });
    cursor = index + value.length;
  }
  if (cursor < code.length) tokens.push({ value: code.slice(cursor), kind: "plain" });
  return tokens;
}

export function SyntaxCode({ code, language }: { code: string; language: string }) {
  return <pre className="detail-code syntax-code" aria-label={`${language} source code`}><code>{tokenize(code, language).map((token, index) => <span className={`tok-${token.kind}`} key={index}>{token.value}</span>)}</code></pre>;
}
