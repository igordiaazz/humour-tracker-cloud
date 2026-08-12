import type { LucideIcon } from "lucide-react";
import { Laugh, Smile, Meh, Frown, Angry } from "lucide-react";

export type Mood = {
  id: string;
  label: string;
  Icon: LucideIcon;
  color: string;
  tags: string[];
};

export const MOODS: Mood[] = [
  {
    id: "awful",
    label: "Péssimo",
    Icon: Angry,
    color: "#ef4444",
    tags: [
      "exausto",
      "ansioso",
      "sobrecarregado",
      "triste",
      "solitário",
      "irritado",
      "desanimado",
      "vazio",
      "perdido",
      "inseguro",
      "culpado",
      "abençoado",
      "esmagado",
      "negativo",
      "sem energia",
    ],
  },
  {
    id: "bad",
    label: "Ruim",
    Icon: Frown,
    color: "#f97316",
    tags: [
      "cansado",
      "frustrado",
      "preocupado",
      "desanimado",
      "tenso",
      "estropiado",
      "impaciente",
      "desiludido",
      "estressado",
      "incomodado",
      "desmotivado",
      "pressionado",
      "distante",
      "reclamão",
      "sem paciência",
    ],
  },
  {
    id: "neutral",
    label: "Neutro",
    Icon: Meh,
    color: "#eab308",
    tags: [
      "tranquilo",
      "distraído",
      "indeciso",
      "reflexivo",
      "no modo avião",
      "ok",
      "neutro",
      "equilibrado",
      "estável",
      "desligado",
      "observador",
      "curioso",
      "paciente",
      "calmo",
      "nível",
    ],
  },
  {
    id: "good",
    label: "Bom",
    Icon: Smile,
    color: "#86efac",
    tags: [
      "aliviado",
      "grato",
      "focado",
      "confiante",
      "motivado",
      "leve",
      "satisfeito",
      "produtivo",
      "tranquilo",
      "otimista",
      "em paz",
      "confortável",
      "esperançoso",
      "orgulhoso",
      "relaxado",
    ],
  },
  {
    id: "great",
    label: "Ótimo",
    Icon: Laugh,
    color: "#22c55e",
    tags: [
      "esperançoso",
      "corajoso",
      "bravo",
      "confiante",
      "animado",
      "realizado",
      "feliz",
      "grato",
      "empolgado",
      "radiante",
      "inspirado",
      "vitorioso",
      "apaixonado",
      "livre",
      "energético",
    ],
  },
];

export const MOOD_BY_ID: Record<string, Mood> = Object.fromEntries(
  MOODS.map((m) => [m.id, m])
);

export const MOOD_SCORE: Record<string, number> = {
  awful: 1,
  bad: 2,
  neutral: 3,
  good: 4,
  great: 5,
};

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function moodForScore(score: number): Mood {
  const idx = Math.min(MOODS.length - 1, Math.max(0, Math.round(score) - 1));
  return MOODS[idx];
}
