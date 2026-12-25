"use client";
import { useEffect, useState, type FormEvent } from "react";
export function Countdown({ date, time }: { date: string; time: string | null }) {
  const [now, setNow] = useState<number>();
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = now ? Math.max(0, Math.floor((Date.parse(`${date}T${time ?? "00:00:00"}+07:00`) - now) / 1000)) : null;
  if (s === null) return <p className="clock">&nbsp;</p>;
  if (s === 0) return <p className="clock">{time ? "It’s time" : "It’s the day"}</p>;
  return <p className="clock">{Math.floor(s/86400)}d {Math.floor(s/3600)%24}h {Math.floor(s/60)%60}m {s%60}s</p>;
}
export function SubmitForm() {
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setBusy(true); setMsg("Sending…");
    try {
      const r = await fetch("/api/public/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form).entries())) });
      const j = await r.json(); setMsg(j.message); if (j.ok) form.reset();
    } catch { setMsg("Could not send. Check your connection."); }
    setBusy(false);
  }
  return (<form onSubmit={send}>
    <select name="kind" aria-label="Type"><option value="wish">Birthday wish</option><option value="question">Question for Sion</option><option value="memory">Memory</option></select>
    <input name="name" maxLength={40} aria-label="Display name" placeholder="Name (leave empty to stay anonymous)" />
    <textarea name="body" required minLength={2} maxLength={500} rows={4} aria-label="Message" placeholder="Your message" />
    <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden />
    <p>Approved messages are shown publicly. Don’t include personal information.</p>
    <button disabled={busy}>Send message</button><p role="status">{msg}</p>
  </form>);
}
export function ArtForm() {
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const body = new FormData(form);
    const file = body.get("image") as File;
    if (file.size > 4 * 1024 * 1024) return setMsg("The image must be 4 MB or smaller.");
    setBusy(true); setMsg("Uploading…");
    try { const r = await fetch("/api/public/fan-art", { method: "POST", body }); const j = await r.json(); setMsg(j.message); if (j.ok) form.reset(); }
    catch { setMsg("Could not upload. Check your connection."); }
    setBusy(false);
  }
  return (<form onSubmit={send}>
    <input name="creator" required maxLength={40} placeholder="Your name" aria-label="Your name" />
    <input name="title" required maxLength={80} placeholder="Artwork title" aria-label="Artwork title" />
    <input name="image" type="file" required accept="image/jpeg,image/png,image/webp" aria-label="Image" />
    <label><input type="checkbox" name="consent" required style={{ width: "auto" }} /> I made this and agree it may be shown publicly after approval.</label><br />
    <button disabled={busy}>Send fan art</button><p role="status">{msg}</p>
  </form>);
}
export function Slider({ items }: { items: { src: string; caption: string }[] }) {
  const [at, setAt] = useState(0);
  const track = () => document.getElementById("slides")!;
  const left = (el: HTMLElement, c: HTMLElement) => c.offsetLeft - (el.clientWidth - c.clientWidth) / 2;
  const go = (n: number) => { const el = track(), c = el.children[n] as HTMLElement | undefined; if (c) el.scrollTo({ left: left(el, c), behavior: "smooth" }); };
  const onScroll = (el: HTMLElement) => {
    const gaps = Array.from(el.children, c => Math.abs(left(el, c as HTMLElement) - el.scrollLeft));
    setAt(gaps.indexOf(Math.min(...gaps)));
  };
  return (<div aria-roledescription="carousel" aria-label="Fan art gallery">
    <div id="slides" className="slides" tabIndex={0} onScroll={e => onScroll(e.currentTarget)}>
      {items.map((x, n) => <figure key={x.src} className={n === at ? "on" : ""}>
        <div className="card">
          <img src={x.src} alt={x.caption} loading="lazy" />
          <figcaption><span>{x.caption}</span><a className="btn" href="#upload">Share yours</a></figcaption>
        </div>
      </figure>)}
    </div>
    <div className="controls">
      <button type="button" aria-label="Previous artwork" disabled={at === 0} onClick={() => go(at - 1)}>‹</button>
      <span>{at + 1} of {items.length}</span>
      <button type="button" aria-label="Next artwork" disabled={at >= items.length - 1} onClick={() => go(at + 1)}>›</button>
    </div>
  </div>);
}
