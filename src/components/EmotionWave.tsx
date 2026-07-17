import { useState } from "react";
import type { EmotionPoint } from "../db/repo";
import { formatDateTime, formatShortDate } from "../utils/date";

interface Props {
  points: EmotionPoint[];
  windowDays: number;
}

const WIDTH = 400;
const HEIGHT = 260;
const PAD = 16;
const DAY_MS = 24 * 60 * 60 * 1000;
const SAMPLES = 240;

interface Coord {
  x: number;
  y: number;
  point: EmotionPoint;
}

export function EmotionWave({ points, windowDays }: Props) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="rounded-2xl border border-foam-100/10 bg-deep-900/30 p-6 text-center text-sm text-foam-200/40">
        まだ波がありません。「思ったことを、今書き留める」から、はじめの一点を。
      </div>
    );
  }

  const now = Date.now();
  const windowStart = now - windowDays * DAY_MS;
  const span = Math.max(1, now - windowStart);
  const xFor = (at: number) => PAD + ((at - windowStart) / span) * (WIDTH - PAD * 2);

  const baselineY = HEIGHT - PAD;
  const maxRise = HEIGHT - PAD * 2;

  // プロットした点が、それぞれ独立した左右対称の山（波）の頂点になる。
  // 幅は固定（だいたい1日分）——点が1つだけでも、くっきり尖った山になる。
  const halfWidthPx = ((WIDTH - PAD * 2) / windowDays) * 1;

  const coords: Coord[] = points.map((p) => ({
    x: xFor(p.at),
    y: baselineY - (p.intensity / 10) * maxRise,
    point: p,
  }));

  function riseAt(x: number): number {
    let maxRiseHere = 0;
    for (const c of coords) {
      const dx = x - c.x;
      if (Math.abs(dx) >= halfWidthPx) continue;
      const rise = (c.point.intensity / 10) * maxRise * 0.5 * (1 + Math.cos((Math.PI * dx) / halfWidthPx));
      if (rise > maxRiseHere) maxRiseHere = rise;
    }
    return maxRiseHere;
  }

  const samples = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const x = PAD + (i / SAMPLES) * (WIDTH - PAD * 2);
    return { x, y: baselineY - riseAt(x) };
  });

  const linePath = samples.map((s, i) => `${i === 0 ? "M" : "L"}${s.x},${s.y}`).join(" ");
  const areaPath = `${linePath} L${WIDTH - PAD},${HEIGHT} L${PAD},${HEIGHT} Z`;
  const hovered = coords.find((c) => c.point.id === hoveredId);

  // 日の区切り目に、薄い縦線。何日分がどこにあるかを見えるようにする。
  const dayLines = Array.from({ length: windowDays + 1 }, (_, i) => {
    const at = windowStart + i * DAY_MS;
    return { at, x: xFor(at) };
  });
  const labelEvery = Math.max(1, Math.round(windowDays / 6));
  const labeled = dayLines.filter((_, i) => i % labelEvery === 0);

  return (
    <div>
      <div className="relative w-full" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="wave-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-mist-300)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--color-mist-300)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {dayLines.map((g) => (
            <line key={g.at} x1={g.x} y1={0} x2={g.x} y2={HEIGHT} stroke="var(--color-foam-100)" strokeOpacity="0.06" />
          ))}
          <path d={areaPath} fill="url(#wave-fill)" />
          <path d={linePath} fill="none" stroke="var(--color-foam-100)" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          {coords.map((c) => (
            <circle
              key={c.point.id}
              cx={c.x}
              cy={c.y}
              r={c.point.id === hoveredId ? 5 : 3}
              fill={c.point.id === hoveredId ? "var(--color-sun-200)" : "var(--color-foam-100)"}
              fillOpacity={c.point.id === hoveredId ? 1 : 0.5}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHoveredId(c.point.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => setHoveredId(hoveredId === c.point.id ? null : c.point.id)}
            />
          ))}
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+10px)]
                       whitespace-nowrap rounded-lg border border-foam-100/10 bg-deep-950/95 px-3 py-2 text-xs shadow-lg"
            style={{ left: `${(hovered.x / WIDTH) * 100}%`, top: `${(hovered.y / HEIGHT) * 100}%` }}
          >
            <p className="text-foam-200/50">{formatDateTime(hovered.point.at)}</p>
            <p className="text-foam-100/90">
              {hovered.point.emotionType ?? "種類なし"} · 強さ {hovered.point.intensity}
            </p>
          </div>
        )}
      </div>

      <div className="relative mt-1 h-4 w-full">
        {labeled.map((g) => (
          <span
            key={g.at}
            className="absolute -translate-x-1/2 whitespace-nowrap text-xs text-foam-200/30"
            style={{ left: `${(g.x / WIDTH) * 100}%` }}
          >
            {formatShortDate(g.at)}
          </span>
        ))}
      </div>
    </div>
  );
}
