"use client";

import { useMemo } from "react";

export default function TimerRing({ msLeft, durationMs }: { msLeft: number; durationMs: number }) {
  const pct = useMemo(() => Math.max(0, Math.min(1, msLeft / durationMs)), [msLeft, durationMs]);
  const r = 26;
  const c = 2 * Math.PI * r;
  const dash = c * pct;
  const danger = msLeft <= 3500;

  return (
    <div className="flex items-center gap-3">
      <svg width="64" height="64" className={danger ? "animate__animated animate__pulse animate__infinite" : ""}>
        <circle cx="32" cy="32" r={r} stroke="rgba(255,255,255,.12)" strokeWidth="8" fill="none" />
        <circle
          cx="32"
          cy="32"
          r={r}
          stroke="currentColor"
          strokeWidth="8"
          fill="none"
          strokeDasharray={`${dash} ${c - dash}`}
          transform="rotate(-90 32 32)"
          className={danger ? "text-error" : "text-primary"}
          strokeLinecap="round"
        />
      </svg>
      <div>
        <div className="text-2xl font-extrabold">{Math.ceil(msLeft / 1000)}s</div>
        <div className="text-xs opacity-70">Time left</div>
      </div>
    </div>
  );
}
