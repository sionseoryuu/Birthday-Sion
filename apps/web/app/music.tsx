"use client";
import { useRef, useState } from "react";

export function Music() {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setOn(false));
    else a.pause();
  };
  return (<>
    <audio ref={audio} src="/song.mp3" loop preload="none" onPlay={() => setOn(true)} onPause={() => setOn(false)} />
    <button type="button" className="music" aria-pressed={on} onClick={toggle}>{on ? "Pause the song" : "♪ Play the song"}</button>
  </>);
}
