"use client";

import { useEffect, useState } from "react";
import type { MoodEntry } from "@/lib/storage";
import { MOOD_BY_ID } from "@/lib/moods";

const DAY_MS = 24 * 60 * 60 * 1000;

const MAX_COLLAPSED = 4;
const COLLAPSED_PEEK = 14;
const CARD_COLLAPSED_H = 60;
const EXPANDED_CARD_H = 132;
const EXPANDED_GAP = 12;
const EXPANDED_STEP = EXPANDED_CARD_H + EXPANDED_GAP;

function relativeDate(dateKey: string): string {
  const today = new Date();
  const d = new Date(dateKey + "T00:00:00");
  const diffDays = Math.round(
    (today.setHours(0, 0, 0, 0) - d.setHours(0, 0, 0, 0)) / 86400000
  );
  if (diffDays === 0) return "hoje";
  if (diffDays === 1) return "ontem";
  const [y, m, day] = dateKey.split("-");
  return `${day}/${m}/${y}`;
}

function timeOf(ts: number): string {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ts));
}

type CardProps = {
  entry: MoodEntry;
  expanded: boolean;
  top: number;
  zIndex: number;
  dim: number;
  onEdit: (entry: MoodEntry) => void;
  onDelete: (id: string) => void;
};

function MomentCard({
  entry,
  expanded,
  top,
  zIndex,
  dim,
  onEdit,
  onDelete,
}: CardProps) {
  const mood = MOOD_BY_ID[entry.moodId];
  const tags = entry.tags ?? [];
  const label = mood?.label ?? "—";

  return (
    <div
      className="absolute inset-x-0 overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] light:border-black/10 light:bg-black/5"
      style={{
        top,
        height: expanded ? EXPANDED_CARD_H : CARD_COLLAPSED_H,
        zIndex,
        opacity: dim < 1 ? dim : 1,
        filter: dim < 1 ? `brightness(${dim})` : undefined,
      }}
    >
      <div className="flex h-full items-center gap-3 px-4">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${mood?.color ?? "#666"}1a` }}
        >
          {mood && (
            <mood.Icon
              size={22}
              strokeWidth={1.75}
              style={{ color: mood.color }}
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-zinc-500 light:text-zinc-400">
            {relativeDate(entry.date)}
          </p>
          <p className="truncate text-sm" style={{ color: mood?.color }}>
            {label}{" "}
            <span className="text-zinc-500 light:text-zinc-400">
              às {timeOf(entry.createdAt)}
            </span>
          </p>

          {expanded && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {tags.length > 0 ? (
                tags.slice(0, 4).map((t) => (
                  <span
                    key={t}
                    className="rounded-full border px-2 py-0.5 text-[10px]"
                    style={{
                      borderColor: `${mood?.color ?? "#888"}55`,
                      color: mood?.color ?? "#aaa",
                    }}
                  >
                    {t}
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-zinc-600 light:text-zinc-400">sem tags</span>
              )}
            </div>
          )}

          {expanded && entry.note && (
            <p className="mt-1 line-clamp-2 text-xs text-zinc-400 light:text-zinc-500">
              {entry.note}
            </p>
          )}
        </div>

        {expanded && (
          <div
            className="flex shrink-0 items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onEdit(entry)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-zinc-300 transition-colors hover:bg-white/10 light:border-black/10 light:bg-black/5 light:text-zinc-700 light:hover:bg-black/10"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              className="rounded-full border border-red-500/30 px-3 py-1.5 text-[11px] text-red-400 transition-colors hover:bg-red-500/15"
            >
              Excluir
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

type Props = {
  entries: MoodEntry[];
  onEdit: (entry: MoodEntry) => void;
  onDelete: (id: string) => void;
};

export default function RecentMoments({ entries, onEdit, onDelete }: Props) {
  const [now, setNow] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    // Mount-guard: anchor "now" only after hydration to avoid impurity in render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
  }, []);

  const recent = (
    now === 0 ? entries : entries.filter((e) => now - e.createdAt <= DAY_MS)
  )
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt);

  if (recent.length === 0) {
    return (
      <section className="flex flex-col gap-3">
        <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500 light:text-zinc-400">
          Últimas 24h
        </h3>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-md light:border-black/10 light:bg-black/5">
          <p className="text-sm text-zinc-400 light:text-zinc-500">
            Nenhum registro nas últimas 24h
          </p>
        </div>
      </section>
    );
  }

  const visible = expanded ? recent : recent.slice(0, MAX_COLLAPSED);
  const hiddenCount = recent.length - visible.length;

  const containerHeight = expanded
    ? recent.length * EXPANDED_STEP
    : CARD_COLLAPSED_H + (visible.length - 1) * COLLAPSED_PEEK;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500 light:text-zinc-400">
          Últimas 24h
        </h3>
        {!expanded && hiddenCount > 0 && (
          <span className="text-[11px] text-zinc-500 light:text-zinc-400">e mais {hiddenCount}</span>
        )}
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded((v) => !v);
          }
        }}
        className="relative w-full cursor-pointer"
        style={{
          height: containerHeight,
          transition: "height 0.5s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        {visible.map((entry, i) => (
          <MomentCard
            key={entry.id}
            entry={entry}
            expanded={expanded}
            top={expanded ? i * EXPANDED_STEP : i * COLLAPSED_PEEK}
            zIndex={expanded ? 1 : visible.length - i}
            dim={expanded ? 1 : 1 - i * 0.16}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      <p className="text-center text-[11px] text-zinc-600 light:text-zinc-400">
        {expanded ? "Toque para empilhar" : "Toque para expandir"}
      </p>
    </section>
  );
}
