"use client";
import { useEffect, useState, type FormEvent } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import FanArt from "./fan-art";
let client: SupabaseClient;
const db = () => (client ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!));
export default function Admin() {
  const [user, setUser] = useState(false); const [rows, setRows] = useState<any[]>([]);
  const [cfg, setCfg] = useState<any>(null); const [filter, setFilter] = useState("pending"); const [msg, setMsg] = useState("");
  async function load() {
    const [a, b] = await Promise.all([db().from("submissions").select("*").order("created_at",{ascending:false}), db().from("event_config").select("*").single()]);
    setRows(a.data ?? []); setCfg(b.data); if (a.error) setMsg("Could not load submissions.");
  }
  useEffect(() => { const { data } = db().auth.onAuthStateChange((_, s) => { setUser(!!s); if (s) setTimeout(load, 0); }); return () => data.subscription.unsubscribe(); }, []);
  const form = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string,string>; };
  async function run(q: PromiseLike<{ error: unknown; data: any }>) { const r = await q; setMsg(r.error || !r.data?.length ? "Not saved. Check your role and the values." : "Saved."); load(); }
  if (!user) return (<section><h1>Admin</h1><form onSubmit={async e => { const f = form(e); const { error } = await db().auth.signInWithPassword({ email: f.email, password: f.password }); setMsg(error ? "Wrong email or password." : ""); }}>
    <input name="email" type="email" aria-label="Email" placeholder="Email" required /><input name="password" type="password" aria-label="Password" placeholder="Password" required /><button>Log in</button></form><p role="alert">{msg}</p></section>);
  return (<section>
    <button onClick={() => db().auth.signOut()}>Log out</button><p role="status">{msg}</p>
    <h2>Submissions</h2>
    <p>{["pending","approved","rejected"].map(s => <button key={s} disabled={filter===s} onClick={() => setFilter(s)}>{s} ({rows.filter(r => r.status===s).length})</button>)}</p>
    {rows.filter(r => r.status===filter).map(r => <article key={r.id}><small>{r.kind}, {r.display_name}, {new Date(r.created_at).toLocaleString("en-GB",{timeZone:"Asia/Jakarta"})}</small><p>{r.body}</p>
      <button onClick={() => run(db().from("submissions").update({status:"approved"}).eq("id",r.id).select())}>Approve</button>
      <button onClick={() => run(db().from("submissions").update({status:"rejected"}).eq("id",r.id).select())}>Reject</button>
      <button onClick={() => run(db().from("submissions").update({is_featured:!r.is_featured}).eq("id",r.id).select())}>{r.is_featured ? "Unfeature" : "Feature"}</button>
      <button onClick={() => confirm("Delete permanently?") && run(db().from("submissions").delete().eq("id",r.id).select())}>Delete</button></article>)}
    <FanArt db={db()} />
    {cfg && <form key={cfg.updated_at + cfg.event_status} onSubmit={e => { const f = form(e); run(db().from("event_config").update({ ...f, event_time: f.event_time || null, updated_at: new Date().toISOString() }).eq("id",true).select()); }}>
      <h2>Event settings</h2>
      {["event_title","event_description","event_date","event_time","livestream_url"].map(k => <label key={k}>{k.replace(/_/g," ")}<input name={k} type={k==="event_date"?"date":k==="event_time"?"time":"text"} defaultValue={cfg[k] ?? ""} required={k!=="event_time"} /></label>)}
      <select name="event_status" aria-label="Status" defaultValue={cfg.event_status}><option>upcoming</option><option>live</option><option>ended</option></select><button>Save settings</button></form>}
  </section>);
}
