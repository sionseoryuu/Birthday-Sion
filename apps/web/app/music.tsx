"use client";
import { useEffect, useRef, useState } from "react";

// "Happy Birthday to You" melody as a music box: [frequency in Hz, beats]
const G = 392, A = 440, B = 493.88, C = 523.25, D = 587.33, E = 659.25, F = 698.46, G5 = 783.99;
const SONG = [[G,.75],[G,.25],[A,1],[G,1],[C,1],[B,2],[G,.75],[G,.25],[A,1],[G,1],[D,1],[C,2],
  [G,.75],[G,.25],[G5,1],[E,1],[C,1],[B,1],[A,2],[F,.75],[F,.25],[E,1],[C,1],[D,1],[C,3]];
const BEAT = .5;

export function Music() {
  const ctx = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [on, setOn] = useState(false);

  function stop() { clearTimeout(timer.current); ctx.current?.close(); ctx.current = null; setOn(false); }

  function play(ac: AudioContext) {
    let t = ac.currentTime + .05;
    for (const [freq, beats] of SONG) {
      const osc = ac.createOscillator(), gain = ac.createGain();
      osc.type = "triangle"; osc.frequency.value = freq;
      gain.gain.setValueAtTime(.2, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + beats * BEAT + .3);
      osc.connect(gain).connect(ac.destination);
      osc.start(t); osc.stop(t + beats * BEAT + .35);
      t += beats * BEAT;
    }
    timer.current = setTimeout(() => play(ac), (t - ac.currentTime + 1) * 1000);
  }

  function toggle() {
    if (ctx.current) return stop();
    ctx.current = new AudioContext(); setOn(true); play(ctx.current);
  }

  useEffect(() => () => { clearTimeout(timer.current); ctx.current?.close(); }, []);

  return <button type="button" className="music" aria-pressed={on} onClick={toggle}>{on ? "Stop the song" : "♪ Play birthday song"}</button>;
}
