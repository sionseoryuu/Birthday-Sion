import { createClient } from "@supabase/supabase-js";
export async function gallery() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return [];
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await db.from("fan_art").select("id,creator_name,artwork_title,storage_path").eq("status","approved").order("created_at",{ascending:false}).limit(12);
  return Promise.all((data ?? []).map(async a => ({ id: a.id as string, creator_name: a.creator_name as string, artwork_title: a.artwork_title as string,
    url: (await db.storage.from("fan-art").createSignedUrl(a.storage_path, 3600)).data?.signedUrl ?? "" })));
}
