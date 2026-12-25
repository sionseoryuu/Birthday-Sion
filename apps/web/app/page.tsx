import { createClient } from "@supabase/supabase-js";
import { gallery } from "./gallery";
import { Effects } from "./effects";
import { Music } from "./music";
import { Countdown, SubmitForm, ArtForm, Slider } from "./client";
export const dynamic = "force-dynamic";
type Row = { id: string; display_name: string; body: string };
type Art = { id: string; creator_name: string; artwork_title: string; url: string };
async function load(): Promise<{ event: any; lists: [string, Row[]][] }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { event: null, lists: [] };
  const db = createClient(url, key);
  const get = async (kind: string) => (await db.from("submissions").select("id,display_name,body").eq("kind", kind).eq("status","approved").order("is_featured",{ascending:false}).order("created_at",{ascending:false}).limit(20)).data ?? [];
  const [event, w, q, m] = await Promise.all([db.from("event_config").select("*").single(), get("wish"), get("question"), get("memory")]);
  return { event: event.data, lists: [["Birthday wishes", w], ["Questions", q], ["Memory wall", m]] };
}
export default async function Page() {
  const { event, lists } = await load();
  const art: Art[] = await gallery();
  const e = event ?? { event_title: "A Night Between Two Years", event_description: "One birthday. One community. Countless memories.", event_date: "2026-12-31", event_time: "23:00:00", livestream_url: "https://www.tiktok.com/@sionseoryuu/live", event_status: "upcoming" };
  const label = e.event_status === "live" ? "Live now on TikTok" : e.event_status === "ended" ? "The livestream has ended" : "Join the celebration";
  return (<main>
    <Effects />
    <Music />
    <div className="grain" aria-hidden />
    <div className="petals" aria-hidden>{Array.from({length:10},(_,i)=><i key={i} style={{left:`${(i*37)%100}%`,animationDelay:`${-i*1.7}s`,animationDuration:`${11+(i%4)*3}s`}} />)}</div>
    <section className="hero">
      <div className="frame"><img src="/hero.jpg" alt="Sion Seoryuu holding a red rose between his lips, beside a clock near midnight" /></div>
      <div className="intro">
        <h1>Sion Seoryuu</h1>
        <p className="hbd">🎉 Happy Birthday, Sion! 🎂</p>
        <p className="sub">Birthday Eve 2027</p>
        <p className="tag">{e.event_title}.</p>
        <p>“One more year, one more story. Let’s make this night unforgettable.”</p>
        <p>{new Date(e.event_date).toLocaleDateString("en-GB",{dateStyle:"long",timeZone:"UTC"})}, {e.event_time ? `${e.event_time.slice(0,5)} WIB` : "time to be announced"}<br />TikTok Live @sionseoryuu</p>
        <Countdown date={e.event_date} time={e.event_time} />
        <a className="btn" href={e.livestream_url} target="_blank" rel="noreferrer">{label}</a>
        <a className="btn ghost" href="#send">Send birthday wishes</a>
      </div>
    </section>
    <section id="art"><h2>Fan art</h2><Slider items={[
      ...["art_delune","keisya","art_delune","","","","art_delune",""].map((by, n) => ({ src: `/gallery/${n+1}.jpg`, caption: by ? `Art by ${by}` : "Fan art for Sion" })),
      ...art.map(a => ({ src: a.url, caption: `${a.artwork_title} by ${a.creator_name}` })),
    ]} /><div id="upload"><ArtForm /></div></section>
    <nav className="cards" aria-label="Take part">
      <a href="#send"><b>Send a wish</b>Leave a message, question, or memory.</a>
      <a href="#art"><b>Share fan art</b>Upload your artwork for the gallery.</a>
      <a href={e.livestream_url} target="_blank" rel="noreferrer"><b>Watch live</b>Meet everyone on TikTok.</a>
    </nav>
    <section id="send"><h2>Leave something for Sion</h2><SubmitForm /></section>
    {lists.map(([title, rows]) => <section key={title}><h2>{title}</h2>{rows.length ? rows.map(r => <article key={r.id}><p>{r.body}</p><small>{r.display_name}</small></article>) : <p>Nothing here yet. Be the first.</p>}</section>)}
    <section><small>© Sion Seoryuu. TikTok Live: @sionseoryuu. <a href="/privacy">Privacy and community guidelines</a></small></section>
  </main>);
}
