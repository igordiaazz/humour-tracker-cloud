# 💭 Umour

> 🌤️ Tracker de humor minimalista — registre como você está se sentindo ao longo do dia e visualize a média em um calendário mensal.

O **Umour** é uma aplicação web focada em bem-estar que permite registrar múltiplos "momentos" por dia, calcular a média do humor em cada data e exibi-la em um calendário colorido por humor. Os dados são persistidos na nuvem (Supabase) e o acesso é protegido por autenticação com Google.

---

## ✨ Funcionalidades

- 🔐 **Login com Google** — autenticação via Supabase (OAuth/PKCE); o app exige login em todas as rotas.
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
| Backend/Dados | [Supabase](https://supabase.com/) (Postgres)     |
| Auth          | Supabase Auth (Google OAuth, PKCE)               |
| Linguagem     | TypeScript                                       |

---

## 📋 Pré-requisitos

- Node.js 18.18+ (recomendado 20+)
- Conta no Supabase (projeto com Google OAuth configurado)
- Gerenciador de pacotes `npm`

---

## 🚀 Instalação e uso

```bash
git clone <url-do-repositorio>
cd umour
npm install
npm run dev
```

Acesse **http://localhost:3000** — você será redirecionado para `/login` caso não esteja autenticado.

### Variáveis de ambiente

Crie um `.env.local` na raiz:

```
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA-CHAVE-ANON
```

### Banco de dados (Supabase SQL Editor)

```sql
create table public.entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  date        text not null,
  mood_id     text not null,
  note        text not null default '',
  tags        text[] not null default '{}',
  created_at  timestamptz not null default now()
);

create index entries_user_date_idx on public.entries (user_id, date);

create or replace function public.set_entry_user_id()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.user_id = auth.uid();
  return new;
end;
$$;

create trigger entries_set_user_id
  before insert on public.entries
  for each row
  execute function public.set_entry_user_id();

alter table public.entries enable row level security;

create policy "own entries select" on public.entries
  for select using (auth.uid() = user_id);
create policy "own entries insert" on public.entries
  for insert with check (auth.uid() = user_id);
create policy "own entries update" on public.entries
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own entries delete" on public.entries
  for delete using (auth.uid() = user_id);
```

### Google OAuth

No Supabase (Authentication → Providers → Google) cole o Client ID/Secret do Google Cloud Console e adicione a redirect URI `https://SEU-PROJETO.supabase.co/auth/v1/callback`. Em **URL Configuration**, adicione `http://localhost:3000/auth/callback` (e a URL de produção).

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
│   ├── login/page.tsx          # Tela de login (Google)
│   ├── auth/callback/route.ts  # Troca o code OAuth por sessão
│   └── globals.css             # Estilos globais e keyframes
├── components/
│   ├── MoodTracker.tsx         # Orquestra registro, edição e exclusão
│   ├── MoodCalendar.tsx        # Calendário mensal + exportação
│   ├── RecentMoments.tsx       # Histórico em stack (estilo notificação)
│   ├── Greeting.tsx            # Saudação com mount-guard (evita hydration)
│   └── auth/
│       ├── LoginScreen.tsx     # Botão "Entrar com Google"
│       └── SignOutButton.tsx   # Botão de sair (canto superior direito)
├── lib/
│   ├── moods.ts                # Humores, scores e helpers
│   ├── entries.ts              # Camada de dados (Supabase): get/save/update/delete
│   └── supabase/
│       ├── client.ts           # Cliente browser
│       ├── server.ts           # Cliente server (cookies async)
│       └── middleware.ts       # updateSession (protege rotas)
└── proxy.ts                    # Redireciona não autenticados para /login
```

---

## 🗂️ Modelo de dados

Cada registro (`MoodEntry`) é persistido na tabela `entries` do Supabase:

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

## 💾 Persistência e autenticação

- 🔐 **Login obrigatório**: `proxy.ts` redireciona usuários não autenticados para `/login`.
- ☁️ Os momentos são salvos na tabela `entries` do Supabase, isolados por `user_id` via RLS (`auth.uid() = user_id`).
- 🪪 O `user_id` é preenchido automaticamente por um trigger (`set_entry_user_id`) no insert — o client não envia esse campo.
- 🔄 `src/lib/entries.ts` expõe `getEntries`, `saveEntry`, `updateEntry`, `deleteEntry` e `migrateLocalEntries` (migração única do `localStorage` legado para a nuvem).
- 🛡️ Toda leitura/escrita respeita a sessão do usuário autenticado.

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
