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
      const r = await fetch("/api/public/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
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
