"use client";
import { useEffect } from "react";
import { recordSnippetEvent } from "@/lib/snippet-stats";
export function SnippetViewTracker({ snippetId }: { snippetId: string }) {
  useEffect(() => { void recordSnippetEvent(snippetId, "view"); }, [snippetId]);
  return null;
}
