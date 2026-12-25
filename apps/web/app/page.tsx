import { createClient } from "@supabase/supabase-js";
import { Countdown, SubmitForm } from "./client";
export const dynamic = "force-dynamic";
async function load() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { event: null, lists: [] };
  const db = createClient(url, key);
  const get = async (kind: string) => (await db.from("submissions").select("id,display_name,body").eq("kind", kind).eq("status","approved").order("is_featured",{ascending:false}).order("created_at",{ascending:false}).limit(20)).data ?? [];
  const [event, w, q, m] = await Promise.all([db.from("event_config").select("*").single(), get("wish"), get("question"), get("memory")]);
  return { event: event.data, lists: [["Birthday wishes", w], ["Questions", q], ["Memory wall", m]] as const };
}
export default async function Page() {
  const { event, lists } = await load();
  const e = event ?? { event_title: "A Night Between Two Years", event_description: "One birthday. One community. Countless memories.", event_date: "2026-12-31", event_time: null, livestream_url: "https://www.tiktok.com/@sionseoryuu/live", event_status: "upcoming" };
  const label = e.event_status === "live" ? "Live now on TikTok" : e.event_status === "ended" ? "The livestream has ended" : "Join the celebration";
  return (<main>
    <section className="hero">
      <p>Sion Seoryuu</p><h1>{e.event_title}</h1><p>{e.event_description}</p>
      <p>{new Date(e.event_date).toLocaleDateString("en-GB",{dateStyle:"long",timeZone:"UTC"})}, {e.event_time ? `${e.event_time.slice(0,5)} WIB` : "time to be announced"}</p>
      <Countdown date={e.event_date} time={e.event_time} />
      <a className="btn" href={e.livestream_url} target="_blank" rel="noreferrer">{label}</a>
      <a className="btn" href="#send">Send birthday wishes</a>
    </section>
    <section id="send"><h2>Leave something for Sion</h2><SubmitForm /></section>
    {lists.map(([title, rows]) => <section key={title}><h2>{title}</h2>{rows.length ? rows.map(r => <article key={r.id}><p>{r.body}</p><small>{r.display_name}</small></article>) : <p>Nothing here yet. Be the first.</p>}</section>)}
    <section><small>© Sion Seoryuu. TikTok Live: @sionseoryuu</small></section>
  </main>);
}
