import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const snippetSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).default(""),
  language: z.string().trim().min(1).max(40),
  category: z.string().trim().min(1).max(40).default("Other"),
  code: z.string().min(1).max(100000),
  visibility: z.enum(["public", "private"]).default("public")
});

function makeSlug(title: string) {
  const base = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "snippet";
  return `${base}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

    const parsed = snippetSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid snippet data.", details: parsed.error.flatten() }, { status: 400 });

    // The connected Supabase database uses the legacy is_public boolean column,
    // not the newer visibility text column used by the form.
    const { visibility, ...snippetFields } = parsed.data;
    const { data, error } = await supabase.from("snippets").insert({
      ...snippetFields,
      is_public: visibility === "public",
      slug: makeSlug(parsed.data.title),
      user_id: user.id
    }).select("id,slug").single();

    if (error) {
      console.error("[snippets:POST] Supabase insert failed:", error.code, error.message);
      return NextResponse.json({ error: "Could not save snippet.", code: error.code }, { status: 400 });
    }
    return NextResponse.json({ snippet: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server configuration error." }, { status: 500 });
  }
}