"use client";
import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
export default function FanArt({ db }: { db: SupabaseClient }) {
  const [rows, setRows] = useState<any[]>([]); const [msg, setMsg] = useState("");
  async function load() {
    const { data, error } = await db.from("fan_art").select("*").order("created_at",{ascending:false});
    if (error) return setMsg("Could not load fan art.");
    setRows(await Promise.all((data ?? []).map(async a => ({ ...a, url: (await db.storage.from("fan-art").createSignedUrl(a.storage_path, 3600)).data?.signedUrl }))));
  }
  useEffect(() => { load(); }, []);
  async function set(id: string, status: string) {
    const r = await db.from("fan_art").update({ status }).eq("id", id).select();
    setMsg(r.error || !r.data?.length ? "Not saved." : "Saved."); load();
  }
  async function remove(a: any) {
    if (!confirm("Delete permanently?")) return;
    const file = await db.storage.from("fan-art").remove([a.storage_path]);
    if (file.error) return setMsg("Could not delete the image.");
    const r = await db.from("fan_art").delete().eq("id", a.id);
    setMsg(r.error ? "Not deleted." : "Deleted."); load();
  }
  return (<><h2>Fan art</h2><p role="status">{msg}</p>
    {rows.map(a => <article key={a.id}><img src={a.url} alt={a.artwork_title} style={{ maxWidth: "100%" }} />
      <p>{a.artwork_title} by {a.creator_name} ({a.status})</p>
      <button onClick={() => set(a.id,"approved")}>Approve</button><button onClick={() => set(a.id,"rejected")}>Reject</button><button onClick={() => remove(a)}>Delete</button></article>)}
  </>);
}
