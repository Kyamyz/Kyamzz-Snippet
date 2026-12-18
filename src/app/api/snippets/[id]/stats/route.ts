import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  action: z.enum(["view", "copy", "download"]),
  visitor: z.string().uuid()
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid snippet." }, { status: 400 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid event." }, { status: 400 });

  const supabase = await createClient();
  const { error } = await supabase.rpc("record_snippet_event", {
    p_snippet_id: id,
    p_action: parsed.data.action,
    p_visitor_key: parsed.data.visitor
  });
  if (error) {
    console.error("[snippet:stats]", error.code, error.message);
    return NextResponse.json({ error: "Could not record statistic." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
