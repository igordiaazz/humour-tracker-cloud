"use client";

import { useEffect, useState } from "react";
import type { MoodEntry } from "@/lib/storage";
import { MOOD_SCORE, dateKey, moodForScore } from "@/lib/moods";

type View = { year: number; month: number };

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function MoodCalendar({ entries }: { entries: MoodEntry[] }) {
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState<View | null>(null);

  useEffect(() => {
    // Mount-guard: compute the initial month only after hydration.
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setView({ year: now.getFullYear(), month: now.getMonth() });
    setMounted(true);
  }, []);

  if (!mounted || !view) {
    return (
      <section className="rounded-2xl border border-white/10 bg-white/5 px-5 py-5 backdrop-blur-md light:border-black/10 light:bg-black/5">
        <div className="h-[300px]" />
      </section>
    );
  }

  const { year, month } = view;
  const todayKey = dateKey(new Date());

  const monthLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month, 1));

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = new Date(year, month, 1).getDay();

  const byDate = new Map<string, MoodEntry[]>();
  for (const e of entries) {
    const arr = byDate.get(e.date);
    if (arr) arr.push(e);
    else byDate.set(e.date, [e]);
  }

  function avgFor(key: string): number | null {
    const list = byDate.get(key);
    if (!list || list.length === 0) return null;
    const sum = list.reduce((acc, e) => acc + (MOOD_SCORE[e.moodId] ?? 0), 0);
    return sum / list.length;
  }

  function go(delta: number) {
    setView((v) => {
      if (!v) return v;
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function exportPlanilha() {
    const title = new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
    }).format(new Date(year, month, 1));

    const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

    const grid: (number | null)[] = [];
    for (let i = 0; i < firstDayOffset; i++) grid.push(null);
    for (let d = 1; d <= daysInMonth; d++) grid.push(d);

    const textColorFor = (hex: string): string => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return lum > 0.6 ? "#1a1a1a" : "#ffffff";
    };

    const cell = (day: number | null): string => {
      if (day === null) {
        return `<td style="background:#ffffff"></td>`;
      }
      const key = dateKey(new Date(year, month, day));
      const avg = avgFor(key);
      if (avg == null) {
        return `<td style="background:#fafafa;color:#9ca3af;text-align:center">${day}</td>`;
      }
      const mood = moodForScore(avg);
      return `<td style="background:${mood.color};color:${textColorFor(
        mood.color
      )};text-align:center;font-weight:600">${day}|${avg.toFixed(1)}</td>`;
    };

    const rows: string[] = [];
    for (let i = 0; i < grid.length; i += 7) {
      rows.push(`<tr>${grid.slice(i, i + 7).map(cell).join("")}</tr>`);
    }

    const html = [
      `<!doctype html>`,
      `<html lang="pt-BR"><head><meta charset="utf-8">`,
      `<title>Calendário de humor — ${title}</title></head>`,
      `<body style="font-family:system-ui,sans-serif">`,
      `<h2>Calendário de humor — ${title}</h2>`,
      `<table border="1" cellpadding="14" cellspacing="0" style="border-collapse:collapse">`,
      `<tr>${weekdays
        .map((w) => `<th style="background:#111827;color:#e5e7eb">${w}</th>`)
        .join("")}</tr>`,
      ...rows,
      `</table></body></html>`,
    ].join("\n");

    const blob = new Blob([html], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `umour-${year}-${String(month + 1).padStart(2, "0")}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 px-5 py-5 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Mês anterior"
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-200 light:text-zinc-500 light:hover:bg-black/10 light:hover:text-zinc-700"
          >
            ‹
          </button>
          <h3 className="text-sm font-medium capitalize text-zinc-200 light:text-zinc-800">
            {monthLabel}
          </h3>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Próximo mês"
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-200 light:text-zinc-500 light:hover:bg-black/10 light:hover:text-zinc-700"
          >
            ›
          </button>
        </div>
        <button
          type="button"
          onClick={exportPlanilha}
          className="shrink-0 rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-zinc-400 transition-all duration-300 hover:bg-white/10 hover:text-zinc-200 light:border-black/10 light:text-zinc-500 light:hover:bg-black/10 light:hover:text-zinc-700"
        >
          Exportar planilha
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] text-zinc-600 light:text-zinc-400">
        {WEEKDAYS.map((w, i) => (
          <div key={i} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1.5">
        {cells.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} />;
          const key = dateKey(new Date(year, month, day));
          const avg = avgFor(key);
          const isFuture = key > todayKey;
          const isToday = key === todayKey;
          const mood = avg != null ? moodForScore(avg) : null;

          const style: React.CSSProperties = isFuture
            ? { opacity: 0.35 }
            : {};
          if (avg != null && !isFuture && mood) {
            style.backgroundColor = `${mood.color}66`;
          }

          const title = (() => {
            if (isFuture) return `${day} · data futura`;
            if (avg == null) return `${day} · sem registro`;
            return `${day} · média ${avg.toFixed(1)} (${mood?.label})`;
          })();

          return (
            <div
              key={key}
              title={title}
              className="flex aspect-square flex-col items-center justify-center rounded-lg text-center transition-all duration-300"
              style={{
                ...style,
                backgroundColor: avg != null && !isFuture ? undefined : "var(--cell-empty)",
                border: isToday ? "1px solid var(--today-ring)" : "1px solid transparent",
              }}
            >
              <span className="text-[10px] text-zinc-500 light:text-zinc-400">{day}</span>
              {avg != null && !isFuture && mood && (
                <span
                  className="text-xs font-medium"
                  style={{ color: mood.color }}
                >
                  {avg.toFixed(1)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
