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

const STORAGE_KEY = "umour:entries";

export function getEntries(): MoodEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const entries = parsed as MoodEntry[];
    const needsId = entries.some((e) => !e.id);
    if (needsId) {
      const fixed = entries.map((e) => (e.id ? e : { ...e, id: makeId() }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fixed));
      return fixed;
    }
    return entries;
  } catch {
    return [];
  }
}

function persist(entries: MoodEntry[]): MoodEntry[] {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }
  return entries;
}

export function saveEntry(entry: MoodEntry): MoodEntry[] {
  const entries = getEntries();
  entries.push(entry);
  return persist(entries);
}

export function updateEntry(
  id: string,
  patch: Partial<Pick<MoodEntry, "moodId" | "note" | "tags">>
): MoodEntry[] {
  const entries = getEntries().map((e) =>
    e.id === id ? { ...e, ...patch } : e
  );
  return persist(entries);
}

export function deleteEntry(id: string): MoodEntry[] {
  const entries = getEntries().filter((e) => e.id !== id);
  return persist(entries);
}
