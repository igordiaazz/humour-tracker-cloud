# 💭 Umour

O **Umour** é uma aplicação web focada em bem-estar que permite registrar múltiplos "momentos" por dia, calcular a média do humor em cada data e exibi-la em um calendário colorido por humor. Os dados são persistidos localmente no navegador (`localStorage`) e não exige autenticação.

---

## ✨ Funcionalidades

- 📝 **Registro de múltiplos momentos por dia** — acumula quantos momentos quiser, com humor, tags e uma nota livre.
- 📊 **Média diária por humor** — cada dia mostra a média (1–5) dos momentos do dia, colorida com a cor do humor correspondente.
- 📅 **Calendário mensal interativo** — navegação entre meses, destaque do dia atual, esmaecimento de dias futuros e células com a média `x.x`.
- 🔔 **Histórico estilo notificação (Apple)** — registros das últimas 24h aparecem empilhados, com o mais recente em destaque e os demais com blur progressivo ao fundo. Toque para expandir em lista ou recolher.
- ✏️ **CRUD completo** — edite ou exclua qualquer momento diretamente do histórico.
- 📤 **Exportação de planilha** — exporte o mês em exibição como uma planilha colorida (células no formato `dia|média`).
- 🌑 **Tema escuro** — interface exclusivamente no tema escuro.
- ✨ **Animações fluidas** — transições suaves respeitando `prefers-reduced-motion`.

---

## 🧱 Stack

| Camada        | Tecnologia                                       |
| ------------- | ------------------------------------------------ |
| Framework     | [Next.js 16](https://nextjs.org/) (App Router)   |
| UI            | React 19 + Tailwind CSS 4                        |
| Ícones        | lucide-react                                     |
| Persistência  | `localStorage` (no navegador, sem backend)       |
| Linguagem     | TypeScript                                       |

---

## 📋 Pré-requisitos

- Node.js 18.18+ (recomendado 20+)
- Gerenciador de pacotes `npm`

---

## 🚀 Instalação e uso

```bash
git clone <url-do-repositorio>
cd umour
npm install
npm run dev
```

Acesse **http://localhost:3000**. Os dados ficam salvos no `localStorage` do navegador — não é necessário criar conta nem configurar backend.

### Scripts disponíveis

| Comando           | Descrição                                        |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Servidor de desenvolvimento (Turbopack)          |
| `npm run build`   | Build de produção                                |
| `npm run start`   | Serve a build de produção                        |
| `npm run lint`    | ESLint                                           |

---

## 📁 Estrutura do projeto

```
src/
├── app/
│   ├── layout.tsx              # Layout raiz, fontes e metadados
│   ├── page.tsx                # Página inicial (monta o MoodTracker)
│   └── globals.css             # Estilos globais e keyframes
├── components/
│   ├── MoodTracker.tsx         # Orquestra registro, edição e exclusão
│   ├── MoodCalendar.tsx        # Calendário mensal + exportação
│   ├── RecentMoments.tsx       # Histórico em stack (estilo notificação)
│   └── Greeting.tsx            # Saudação com mount-guard (evita hydration)
└── lib/
    ├── moods.ts                # Humores, scores e helpers
    └── entries.ts              # Camada de dados (localStorage): get/save/update/delete
```

---

## 🗂️ Modelo de dados

Cada registro (`MoodEntry`) é persistido no `localStorage` do navegador:

```ts
type MoodEntry = {
  id: string;        // uuid (banco) ou makeId() no client
  date: string;      // YYYY-MM-DD
  moodId: string;    // "awful" | "bad" | "neutral" | "good" | "great"
  note: string;      // texto livre (opcional)
  tags: string[];    // tags associadas ao humor
  createdAt: number; // timestamp (ms), mapeado de created_at (timestamptz)
};
```

Os humores e suas pontuações (`MOOD_SCORE`) estão em `src/lib/moods.ts`:

| id        | rótulo    | score | cor       |
| --------- | --------- | ----- | --------- |
| `awful`   | Péssimo   | 1     | `#ef4444` |
| `bad`     | Ruim      | 2     | `#f97316` |
| `neutral` | Neutro    | 3     | `#eab308` |
| `good`    | Bom       | 4     | `#86efac` |
| `great`   | Ótimo     | 5     | `#22c55e` |

A média diária é a média aritmética dos `MOOD_SCORE` dos momentos do dia, e o humor exibido vem de `moodForScore(média)`.

---

## 💾 Persistência

- 💾 Os momentos são salvos no `localStorage` do navegador (chave `umour:entries`), sem backend nem autenticação.
- 🔄 `src/lib/entries.ts` expõe `getEntries`, `saveEntry`, `updateEntry` e `deleteEntry`, todas assíncronas para manter a mesma interface de uso.
- 🌐 Os dados são locais ao navegador/dispositivo — não há sincronização entre dispositivos.

---

## 🌑 Tema

O aplicativo utiliza exclusivamente o tema escuro.

---

## 📤 Exportação da planilha

No canto superior do calendário, o botão **Exportar planilha** gera um arquivo `.xls` (tabela HTML aberta nativamente pelo Excel/Sheets) contendo:

- 📌 Título com mês e ano;
- 🗓️ Cabeçalho dos dias da semana;
- 🎨 Uma célula por dia, no formato `dia|média` (ex.: `12|3.5`), com o **fundo na cor do humor** da média daquele dia.

> Observação: planilhas CSV não suportam cor de fundo em células, por isso a exportação usa uma tabela HTML/Excel.

---

## ♿ Acessibilidade e animação

- Componentes que dependem da data atual usam *mount-guard* (`useEffect`) para evitar mismatch de hidratação.
- Animações respeitam `prefers-reduced-motion`.
- O stack de histórico é acionável por teclado (Enter/Espaço).

---

## 📄 Licença

Projeto privado — uso pessoal.
