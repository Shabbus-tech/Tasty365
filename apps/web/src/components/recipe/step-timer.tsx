"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Short beep with the Web Audio API (no sound files); silently skipped where unsupported. */
function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.2, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.3);
    });
    navigator.vibrate?.([200, 100, 200]);
  } catch {}
}

/** Countdown for a step that says "about N minutes". */
export function StepTimer({ minutes }: { minutes: number }) {
  const total = minutes * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const s = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        setRunning(false);
        beep();
      }
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    endAt.current = Date.now() + left * 1000;
    setRunning(true);
  };

  if (left === total && !running) {
    return (
      <button type="button" onClick={start} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent-soft px-4 text-sm font-semibold text-accent-text ring-1 ring-accent-light hover:bg-accent-light/40">
        <Timer size={18} aria-hidden /> Start {minutes}-minute timer
      </button>
    );
  }
  return (
    <div className="inline-flex items-center gap-3 rounded-full bg-accent-soft px-4 py-2 ring-1 ring-accent-light">
      <Timer size={18} className="text-accent-text" aria-hidden />
      <span className="min-w-14 text-2xl font-bold tabular-nums" role="timer" aria-live={left === 0 ? "assertive" : "off"}>
        {left === 0 ? "Time’s up!" : fmt(left)}
      </span>
      {left > 0 && (
        <button type="button" onClick={running ? () => setRunning(false) : start} aria-label={running ? "Pause timer" : "Resume timer"} className="rounded-full p-1.5 text-primary hover:bg-surface">
          {running ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
        </button>
      )}
      <button type="button" onClick={() => { setRunning(false); setLeft(total); }} aria-label="Reset timer" className="rounded-full p-1.5 text-primary hover:bg-surface">
        <RotateCcw size={18} aria-hidden />
      </button>
    </div>
  );
}
