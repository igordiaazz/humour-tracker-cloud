"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import Greeting from "@/components/Greeting";
import RecentMoments from "@/components/RecentMoments";
import MoodCalendar from "@/components/MoodCalendar";
import { MOODS, dateKey } from "@/lib/moods";
import {
  getEntries,
  saveEntry,
  updateEntry,
  deleteEntry,
  makeId,
  type MoodEntry,
} from "@/lib/storage";

export default function MoodTracker() {
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [entries, setEntries] = useState<MoodEntry[]>([]);

  useEffect(() => {
    // Load from localStorage only after mount to avoid SSR hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntries(getEntries());
  }, []);

  const activeMood = MOODS.find((m) => m.id === selected) ?? null;

  function resetForm() {
    setSelected(null);
    setNote("");
    setTags([]);
    setEditingId(null);
    setSavedMsg(null);
  }

  function pick(id: string) {
    if (selected === id) {
      setSelected(null);
      setTags([]);
      setSavedMsg(null);
      return;
    }
    setSelected(id);
    setTags([]);
    setSavedMsg(null);
  }

  function toggleTag(tag: string) {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function startEdit(entry: MoodEntry) {
    setSelected(entry.moodId);
    setNote(entry.note);
    setTags(entry.tags ?? []);
    setEditingId(entry.id);
    setSavedMsg(null);
  }

  function register() {
    if (!selected) return;
    if (editingId) {
      setEntries(
        updateEntry(editingId, { moodId: selected, note, tags })
      );
      setSavedMsg("Momento atualizado.");
    } else {
      const entry: MoodEntry = {
        id: makeId(),
        date: dateKey(new Date()),
        moodId: selected,
        note,
        tags,
        createdAt: Date.now(),
      };
      setEntries(saveEntry(entry));
      setSavedMsg("Momento registrado.");
    }
    setSelected(null);
    setNote("");
    setTags([]);
    setEditingId(null);
  }

  function handleDelete(id: string) {
    if (editingId === id) resetForm();
    setEntries(deleteEntry(id));
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-md flex-col gap-5">
        <Greeting />

        <div>
          <h2 className="mb-8 text-center text-xl font-medium text-zinc-200 light:text-zinc-800">
            Como você está hoje?
          </h2>

          <div className="grid grid-cols-5 gap-3">
            {MOODS.map((mood) => {
              const isActive = selected === mood.id;
              const { Icon } = mood;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => pick(mood.id)}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-5 backdrop-blur-md transition-all hover:bg-white/10 light:border-black/10 light:bg-black/5 light:hover:bg-black/10"
                  style={
                    isActive
                      ? {
                          borderColor: mood.color,
                          backgroundColor: `${mood.color}1a`,
                        }
                      : undefined
                  }
                  aria-pressed={isActive}
                >
                  <Icon
                    size={28}
                    strokeWidth={1.75}
                    className="transition-transform"
                    style={{
                      color: isActive ? mood.color : "var(--muted)",
                      transform: isActive ? "scale(1.15)" : undefined,
                    }}
                  />
                  <span
                    className="text-xs"
                    style={{ color: isActive ? mood.color : "var(--muted)" }}
                  >
                    {mood.label}
                  </span>
                </button>
              );
            })}
          </div>

          {activeMood && (
            <div
              key={selected}
              className="mt-6 animate-[reveal_0.55s_cubic-bezier(0.16,1,0.3,1)]"
            >
              <p className="mb-3 text-center text-xs text-zinc-500 light:text-zinc-500">
                O que combina com esse humor?
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {activeMood.tags.map((tag) => {
                  const isOn = tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className="rounded-full border px-3 py-1.5 text-xs transition-all"
                      style={{
                        borderColor: isOn ? activeMood.color : "var(--divider)",
                        backgroundColor: isOn ? `${activeMood.color}26` : "transparent",
                        color: isOn ? activeMood.color : "var(--muted)",
                      }}
                      aria-pressed={isOn}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeMood && (
            <div className="mt-10 animate-[reveal_0.55s_cubic-bezier(0.16,1,0.3,1)]">
              <label
                htmlFor="note"
                className="mb-2 block text-sm"
                style={{ color: activeMood.color }}
              >
                Algum motivo? (opcional)
              </label>
              <textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="O que está te fazendo sentir assim?"
                className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-100 backdrop-blur-md placeholder:text-zinc-600 outline-none focus:border-white/25 light:border-black/10 light:bg-black/5 light:text-zinc-900 light:placeholder:text-zinc-400 light:focus:border-black/25"
              />

              <div className="mt-4 flex gap-2">
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-full border border-white/15 px-5 py-3.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/10 light:border-black/15 light:text-zinc-700 light:hover:bg-black/10"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="button"
                  onClick={register}
                  className="flex-1 rounded-full py-3.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
                  style={{ backgroundColor: activeMood.color }}
                >
                  {editingId ? "Salvar alterações" : "Registrar humor"}
                </button>
              </div>
            </div>
          )}
        </div>

        {savedMsg && (
          <p className="flex animate-[reveal_0.55s_cubic-bezier(0.16,1,0.3,1)] items-center justify-center gap-2 text-center text-sm text-zinc-400 light:text-zinc-500">
            {savedMsg}
            <Check size={16} strokeWidth={2.5} />
          </p>
        )}

        <RecentMoments
          entries={entries}
          onEdit={startEdit}
          onDelete={handleDelete}
        />
        <MoodCalendar entries={entries} />
      </div>
    </main>
  );
}
