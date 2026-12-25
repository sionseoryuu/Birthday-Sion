"use client";
import { useEffect, useRef, useState } from "react";

export function Effects() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState<{ src: string; alt: string }>();

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // scroll: reveal sections as they enter the screen
    const io = new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    if (!calm) document.querySelectorAll("main>section:not(.hero), .cards a, article").forEach(el => {
      el.classList.add("reveal"); io.observe(el);
    });

    // scroll: progress bar
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty("--read", String(max > 0 ? scrollY / max : 0));
    };
    onScroll(); addEventListener("scroll", onScroll, { passive: true });

    // click: ripple, rose petals, and artwork zoom
    const spawn = (cls: string, x: number, y: number, dx = 0, dy = 0) => {
      const el = document.createElement("span");
      el.className = cls;
      el.style.cssText = `left:${x}px;top:${y}px;--dx:${dx}px;--dy:${dy}px`;
      el.onanimationend = () => el.remove();
      document.body.appendChild(el);
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t instanceof HTMLImageElement && t.closest(".slides")) {
        setZoom({ src: t.src, alt: t.alt }); dialog.current?.showModal(); return;
      }
      const hit = t.closest("button, .btn, .cards a");
      if (!hit || calm) return;
      const r = hit.getBoundingClientRect();
      const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
      spawn("ripple", x, y);
      for (let i = 0; i < 6; i++) spawn("burst", x, y, Math.cos(i) * 55, Math.sin(i) * 55);
    };
    addEventListener("click", onClick);
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("click", onClick); };
  }, []);

  return (<>
    <div className="progress" aria-hidden />
    <dialog ref={dialog} className="zoom" aria-label="Artwork preview" onClick={() => dialog.current?.close()}>
      {zoom && <img src={zoom.src} alt={zoom.alt} />}
      <button type="button">Close</button>
    </dialog>
  </>);
}
