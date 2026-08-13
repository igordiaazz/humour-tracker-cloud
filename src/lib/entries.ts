import { createClient } from "@/lib/supabase/client";

export type MoodEntry = {
  id: string;
  date: string;
  moodId: string;
  note: string;
  tags: string[];
  createdAt: number;
};

export function makeId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return String(Date.now()) + Math.random().toString(36).slice(2);
}

type Row = {
  id: string;
  date: string;
  mood_id: string;
  note: string;
  tags: string[] | null;
  created_at: string;
};

function mapRow(r: Row): MoodEntry {
  return {
    id: r.id,
    date: r.date,
    moodId: r.mood_id,
    note: r.note,
    tags: r.tags ?? [],
    createdAt: new Date(r.created_at).getTime(),
  };
}

export async function getEntries(): Promise<MoodEntry[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("entries")
    .select("id, date, mood_id, note, tags, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(mapRow);
}

const LEGACY_KEY = "umour:entries";

export async function loadGuestEntries(): Promise<MoodEntry[]> {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as MoodEntry[]) : [];
  } catch {
    return [];
  }
}

function writeGuestEntries(entries: MoodEntry[]): void {
  try {
    window.localStorage.setItem(LEGACY_KEY, JSON.stringify(entries));
  } catch {
    /* ignore quota / private mode errors */
  }
}

export async function migrateLocalEntries(): Promise<MoodEntry[]> {
  if (typeof window === "undefined") return [];
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(LEGACY_KEY);
  } catch {
    return [];
  }
  if (!raw) return [];

  let parsed: MoodEntry[];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    parsed = arr as MoodEntry[];
  } catch {
    return [];
  }

  if (parsed.length === 0) {
    try {
      window.localStorage.removeItem(LEGACY_KEY);
    } catch {
      /* ignore */
    }
    return [];
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("entries")
    .insert(
      parsed.map((e) => ({
        id: e.id,
        date: e.date,
        mood_id: e.moodId,
        note: e.note,
        tags: e.tags ?? [],
        created_at: new Date(e.createdAt).toISOString(),
      }))
    )
    .select("id, date, mood_id, note, tags, created_at");

  try {
    window.localStorage.removeItem(LEGACY_KEY);
  } catch {
    /* ignore */
  }

  if (error) throw error;
  return (data as Row[]).map(mapRow);
}

export async function saveEntry(entry: MoodEntry): Promise<MoodEntry> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("entries")
    .insert({
      id: entry.id,
      date: entry.date,
      mood_id: entry.moodId,
      note: entry.note,
      tags: entry.tags,
    })
    .select("id, date, mood_id, note, tags, created_at")
    .single();
  if (error) throw error;
  return mapRow(data as Row);
}

export async function updateEntry(
  id: string,
  patch: Partial<Pick<MoodEntry, "moodId" | "note" | "tags">>
): Promise<MoodEntry> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("entries")
    .update({
      mood_id: patch.moodId,
      note: patch.note,
      tags: patch.tags,
    })
    .eq("id", id)
    .select("id, date, mood_id, note, tags, created_at")
    .single();
  if (error) throw error;
  return mapRow(data as Row);
}

export async function deleteEntry(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("entries").delete().eq("id", id);
  if (error) throw error;
}

export async function saveGuestEntry(entry: MoodEntry): Promise<MoodEntry> {
  const entries = await loadGuestEntries();
  const next = [entry, ...entries.filter((e) => e.id !== entry.id)];
  writeGuestEntries(next);
  return entry;
}

export async function updateGuestEntry(
  id: string,
  patch: Partial<Pick<MoodEntry, "moodId" | "note" | "tags">>
): Promise<MoodEntry> {
  const entries = await loadGuestEntries();
  const idx = entries.findIndex((e) => e.id === id);
  if (idx === -1) throw new Error("Registro não encontrado");
  const updated: MoodEntry = { ...entries[idx], ...patch };
  entries[idx] = updated;
  writeGuestEntries(entries);
  return updated;
}

export async function deleteGuestEntry(id: string): Promise<void> {
  const entries = await loadGuestEntries();
  writeGuestEntries(entries.filter((e) => e.id !== id));
}
