import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
const imageUrl=z.string().trim().max(2048).refine(value=>{if(!value)return true;try{const u=new URL(value);return u.protocol==="https:"||u.protocol==="http:";}catch{return false;}},"Image URL must use HTTP or HTTPS.");
const snippetSchema=z.object({title:z.string().trim().min(1).max(100),description:z.string().trim().max(500).default(""),language:z.string().trim().min(1).max(40),category:z.string().trim().min(1).max(40).default("Other"),code:z.string().min(1).max(100000),visibility:z.enum(["public","private"]).default("public"),readme_md:z.string().max(30000).default(""),preview_image_url:imageUrl.default("")});
function makeSlug(title:string){const base=title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"snippet";return `${base}-${crypto.randomUUID().slice(0,8)}`;}
export async function POST(request:Request){
 try{
  const supabase=await createClient();const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user)return NextResponse.json({error:"Authentication required."},{status:401});
  const parsed=snippetSchema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:"Invalid snippet data.",details:parsed.error.flatten()},{status:400});
  const {visibility,preview_image_url,...fields}=parsed.data;
  const {data,error}=await supabase.from("snippets").insert({...fields,preview_image_url:preview_image_url||null,is_public:visibility==="public",visibility,slug:makeSlug(parsed.data.title),user_id:user.id}).select("id,slug").single();
  if(error){console.error("[snippets:POST]",error.code,error.message);return NextResponse.json({error:"Could not save snippet.",code:error.code},{status:400});}
  return NextResponse.json({snippet:data},{status:201});
 }catch(error){console.error("[snippets:POST] unexpected",error);return NextResponse.json({error:"Server configuration error."},{status:500});}
}