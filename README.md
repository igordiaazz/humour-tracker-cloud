# 💭 umour

> 🌤️ Tracker de humor minimalista — registre como você está se sentindo ao longo do dia e visualize a média em um calendário mensal.

O **umour** é uma aplicação web focada em bem-estar que permite registrar múltiplos "momentos" por dia, calcular a média do humor em cada data e exibi-la em um calendário colorido por humor. Tudo roda no navegador, com persistência local (`localStorage`) e sem necessidade de conta.

---

## ✨ Funcionalidades

- 📝 **Registro de múltiplos momentos por dia** — ao contrário de trackers tradicionais (1 registro/dia), o umour acumula quantos momentos quiser, com humor, tags e uma nota livre.
- 📊 **Média diária por humor** — cada dia do calendário mostra a média (1–5) de todos os momentos registrados, arredondada para o inteiro mais próximo e colorida com a cor do humor correspondente.
- 📅 **Calendário mensal interativo** — navegação entre meses (anterior/próximo), destaque para o dia atual, esmaecimento de dias futuros e células com a média `x.x`.
- 🔔 **Histórico estilo notificação (Apple)** — os registros das últimas 24h aparecem empilhados, com o mais recente em destaque e os demais progressivamente mais escuros. Toque para expandir em lista ou recolher novamente.
- ✏️ **CRUD completo** — edite ou exclua qualquer momento diretamente do histórico.
- 📤 **Exportação de planilha** — exporte o mês em exibição como uma planilha colorida (células no formato `dia|média`, com o fundo na cor do humor correspondente).
- 🌗 **Tema claro e escuro** — alterna entre os modos no canto superior direito; a preferência é salva localmente.
- ✨ **Animações fluidas** — transições suaves respeitando `prefers-reduced-motion`.

---

## 🧱 Stack

| Camada        | Tecnologia                                      |
| ------------- | ----------------------------------------------- |
| Framework     | [Next.js 16](https://nextjs.org/) (App Router)  |
| UI            | React 19 + Tailwind CSS 4                       |
| Ícones        | lucide-react                                    |
| Persistência  | `localStorage` (sem backend)                    |
| Linguagem     | TypeScript                                      |

---

## 📋 Pré-requisitos

- Node.js 18.18+ (recomendado 20+)
- Gerenciador de pacotes `npm` (ou `pnpm`/`yarn`, se preferir)

---

## 🚀 Instalação e uso

```bash
# clone o repositório
git clone <url-do-repositorio>
cd umour

# instale as dependências
npm install

# ambiente de desenvolvimento
npm run dev
```

Acesse **http://localhost:3000**.

### Scripts disponíveis

| Comando           | Descrição                                        |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Inicia o servidor de desenvolvimento (Turbopack) |
| `npm run build`   | Gera a build de produção                         |
| `npm run start`   | Serve a build de produção                        |
| `npm run lint`    | Executa o ESLint                                 |

---

## 📁 Estrutura do projeto

```
src/
├── app/
│   ├── layout.tsx        # Layout raiz, fontes e metadados
│   ├── page.tsx          # Página inicial (monta o MoodTracker)
│   └── globals.css       # Estilos globais e keyframes de animação
├── components/
│   ├── MoodTracker.tsx   # Orquestra o registro, edição e exclusão
│   ├── MoodCalendar.tsx  # Calendário mensal + exportação de planilha
│   ├── RecentMoments.tsx # Histórico em stack (estilo notificação)
│   └── Greeting.tsx      # Saudação com mount-guard (evita hydration mismatch)
└── lib/
    ├── moods.ts          # Definição de humores, scores e helpers
    └── storage.ts        # Leitura/escrita, atualização e exclusão de registros
```

---

## 🗂️ Modelo de dados

Cada registro (`MoodEntry`) representa um **momento**:

```ts
type MoodEntry = {
  id: string;        // gerado via crypto.randomUUID()
  date: string;      // YYYY-MM-DD (data local, usada para agrupar por dia)
  moodId: string;    // "awful" | "bad" | "neutral" | "good" | "great"
  note: string;      // texto livre (opcional)
  tags: string[];    // tags associadas ao humor
  createdAt: number; // timestamp (ms) da criação
};
```

Os humores e suas pontuações (`MOOD_SCORE`) são definidos em `src/lib/moods.ts`:

| id        | rótulo    | score | cor       |
| --------- | --------- | ----- | --------- |
| `awful`   | Péssimo   | 1     | `#ef4444` |
| `bad`     | Ruim      | 2     | `#f97316` |
| `neutral` | Neutro    | 3     | `#eab308` |
| `good`    | Bom       | 4     | `#86efac` |
| `great`   | Ótimo     | 5     | `#22c55e` |

A média diária é calculada como a média aritmética dos `MOOD_SCORE` dos momentos do dia, e o humor exibido vem de `moodForScore(média)` (índice `round(média) - 1`, limitado a `0..4`).

---

## 💾 Persistência

- 🗄️ Os dados ficam em `localStorage` sob a chave `umour:entries`.
- 🔧 `getEntries()` normaliza registros antigos (sem `id`) atribuindo um `id` na primeira leitura.
- ➕ `saveEntry` faz **append** (registros nunca sobrescrevem outros do mesmo dia).
- ✏️🗑️ `updateEntry` e `deleteEntry` permitem o CRUD pelo histórico.
- 🛡️ Toda leitura/escrita é protegida contra SSR (verifica `typeof window`).

---

## 🌗 Tema claro e escuro

O aplicativo possui um seletor de tema fixo no canto superior direito (ícone ☀️/🌙). O estado é persistido em `localStorage` (`umour:theme`) e aplicado antes da pintura da página (via script inline) para evitar mudança visual repentina (FOUC). Em telas menores, o botão permanece acessível e responsivo.

---

## 📤 Exportação da planilha

No canto superior do calendário, o botão **Exportar planilha** gera um arquivo `.xls` (tabela HTML aberta nativamente pelo Excel/Sheets) contendo:

- 📌 Título com mês e ano;
- 🗓️ Cabeçalho dos dias da semana;
- 🎨 Uma célula por dia, no formato `dia|média` (ex.: `12|3.5`), com o **fundo na cor do humor** da média daquele dia.

> Observação: planilhas CSV não suportam cor de fundo em células, por isso a exportação usa uma tabela HTML/Excel. Se precisar de um `.csv` puro ou de um `.xlsx` real, é só avisar.

---

## ♿ Acessibilidade e animação

- Componentes que dependem da data atual usam *mount-guard* (`useEffect`) para evitar mismatch de hidratação.
- Animações respeitam `prefers-reduced-motion`.
- O stack de histórico é acionável por teclado (Enter/Espaço).

---

## 📄 Licença

Projeto privado — uso pessoal.
