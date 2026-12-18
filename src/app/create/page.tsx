import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CreateSnippetForm } from "@/components/create-snippet-form";

export const metadata = { title: "Create snippet" };

export default async function CreatePage() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");
  } catch {
    redirect("/login");
  }

  return <div className="page-wrap create-page">
    <div className="eyebrow">PUBLISH A LITTLE PIECE OF KNOWLEDGE</div>
    <h1 className="page-title">Create <span>snippet.</span></h1>
    <p className="page-intro">Add your code, choose a language, and share it with the community.</p>
    <CreateSnippetForm />
  </div>;
}