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

function readAll(): MoodEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as MoodEntry[]) : [];
  } catch {
    return [];
  }
}

function writeAll(entries: MoodEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
  }
}

export async function getEntries(): Promise<MoodEntry[]> {
  return readAll().sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveEntry(entry: MoodEntry): Promise<MoodEntry> {
  const all = readAll();
  all.push(entry);
  writeAll(all);
  return entry;
}

export async function updateEntry(
  id: string,
  patch: Partial<Pick<MoodEntry, "moodId" | "note" | "tags">>
): Promise<MoodEntry> {
  const all = readAll();
  const idx = all.findIndex((e) => e.id === id);
  if (idx === -1) throw new Error("Registro não encontrado.");
  const updated: MoodEntry = { ...all[idx], ...patch };
  all[idx] = updated;
  writeAll(all);
  return updated;
}

export async function deleteEntry(id: string): Promise<void> {
  writeAll(readAll().filter((e) => e.id !== id));
}
