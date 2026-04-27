# Spec: Drizzle ORM + Postgres + IA (Vercel AI SDK)

## Visão Geral

O devroast precisa de persistência para armazenar submissões de código e os resultados gerados pela IA (score, verdict, issues, diff). As submissões são **anônimas** e aparecem **automaticamente** no leaderboard sem moderação.

### Stack de dados

| Camada | Escolha |
|---|---|
| ORM | Drizzle ORM |
| Banco | Postgres 17 (Docker) |
| Driver | `postgres` (node-postgres puro, sem Prisma adapter) |
| Migrations | Drizzle Kit |
| IA | Vercel AI SDK (`ai`) — agnóstico de provider |

---

## Enums

### `supported_language`

Alinhado com `SupportedLanguage` da spec de language-detection (`specs/language-detection.md`):

```ts
export const supportedLanguageEnum = pgEnum("supported_language", [
  "javascript",
  "typescript",
  "python",
  "rust",
  "go",
  "java",
  "cpp",
  "sql",
  "html",
  "css",
  "php",
  "ruby",
  "shell",
  "json",
  "yaml",
]);
```

### `verdict`

Derivado dos estados visuais da Screen 2 (Roast Results) e Screen 4 (OG Image). Representa a avaliação geral do código:

```ts
export const verdictEnum = pgEnum("verdict", [
  "needs_serious_help", // score 0–2   | accent-red    | critical
  "bad_practices",      // score 2–4   | accent-red    | critical
  "mediocre",           // score 4–6   | accent-amber  | warning
  "decent",             // score 6–8   | accent-green  | good
  "clean_code",         // score 8–10  | accent-green  | good
]);
```

> O frontend usa `verdict` para escolher a cor do badge (`critical` → vermelho, `warning` → âmbar, `good` → verde) e o ícone de status no `ScoreRing`.

### `issue_severity`

Alinhado com as variantes do componente `Badge` (`src/components/ui/badge.tsx`):

```ts
export const issueSeverityEnum = pgEnum("issue_severity", [
  "critical", // accent-red
  "warning",  // accent-amber
  "good",     // accent-green (positivo — algo que o código faz bem)
]);
```

---

## Tabelas

### `roasts`

Tabela principal. Cada linha representa uma submissão de código + o resultado gerado pela IA.

```ts
export const roasts = pgTable("roasts", {
  id:           uuid("id").primaryKey().defaultRandom(),
  code:         text("code").notNull(),
  language:     supportedLanguageEnum("language").notNull(),
  lineCount:    integer("line_count").notNull(),
  roastMode:    boolean("roast_mode").notNull().default(false),

  // resultado da IA
  score:        real("score").notNull(),               // 0.0 – 10.0
  verdict:      verdictEnum("verdict").notNull(),
  roastComment: text("roast_comment").notNull(),        // frase sarcástica da IA
  improvedCode: text("improved_code"),                  // nullable — versão melhorada para o diff

  createdAt:    timestamp("created_at", { withTimezone: true })
                  .notNull()
                  .defaultNow(),
});
```

**Sem `user_id`** — submissões anônimas. Toda linha criada é imediatamente visível no leaderboard.

**Query do leaderboard** — ordena por `score ASC` (piores primeiro), sem nenhum filtro de aprovação:

```ts
db.select().from(roasts).orderBy(asc(roasts.score)).limit(10)
```

**Relação com o design:**

| Campo | Onde aparece no design |
|---|---|
| `code` | Screen 1 editor, Screen 2 Code Preview, Screen 3 Entry code block |
| `language` | Screen 2 meta row, Screen 3 entry meta, Screen 4 `lang: javascript` |
| `line_count` | Screen 2 `7 lines`, Screen 3 entry meta |
| `roast_mode` | Screen 1 toggle |
| `score` | Screen 2 `ScoreRing` (3.5), Screen 3 rank entry, Screen 4 big number |
| `verdict` | Screen 2 badge `needs_serious_help`, Screen 4 verdict row |
| `roast_comment` | Screen 2 `"this code looks like..."`, Screen 4 quote |
| `improved_code` | Screen 2 Diff Section (lado direito do diff) |

---

### `roast_issues`

Issues individuais identificadas pela IA. Cada roast pode ter N issues (o design mostra 4 num grid 2×2).

```ts
export const roastIssues = pgTable("roast_issues", {
  id:       uuid("id").primaryKey().defaultRandom(),
  roastId:  uuid("roast_id")
              .notNull()
              .references(() => roasts.id, { onDelete: "cascade" }),
  severity: issueSeverityEnum("severity").notNull(),
  title:    varchar("title", { length: 120 }).notNull(),
  description: text("description").notNull(),
  order:    integer("order").notNull(), // posição no grid (0-indexed)
});
```

**Relação com o design (Screen 2 — `// detailed_analysis`):**

| Campo | Onde aparece |
|---|---|
| `severity` | Badge colorido no card head (`critical` / `warning` / `good`) |
| `title` | `card1Title` — ex.: "using var instead of const/let" |
| `description` | `card1Desc` — explicação curta |
| `order` | Ordem de renderização no grid 2×2 |

---

## Diagrama ER

```
roasts
  id (pk)
  code
  language         ─── enum: supported_language
  line_count
  roast_mode
  score
  verdict          ─── enum: verdict
  roast_comment
  improved_code
  created_at
      │
      │ 1:N
      ▼
roast_issues
  id (pk)
  roast_id (fk)
  severity         ─── enum: issue_severity
  title
  description
  order
```

---

## Docker Compose

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: devroast
      POSTGRES_PASSWORD: devroast
      POSTGRES_DB: devroast
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### `.env.example`

```env
DATABASE_URL="postgres://devroast:devroast@localhost:5432/devroast"

# Vercel AI SDK — escolha um provider
# OPENAI_API_KEY=""
# ANTHROPIC_API_KEY=""
```

---

## Fluxo de dados (submissão → leaderboard)

```
[HomePage]
  └── usuario cola codigo + seleciona language + toggle roast_mode
  └── clica "$ roast_my_code"
        │
        ▼
[Server Action: src/app/actions/roast.ts]
  1. Recebe { code, language, roastMode }
  2. Conta line_count = code.split("\n").length
  3. Chama Vercel AI SDK com generateObject()
        │
        ▼
[Vercel AI SDK]
  └── prompt: sistema (modo normal ou roast máximo) + código do usuário
  └── schema Zod → structured output:
        {
          score: number,          // 0.0 – 10.0
          verdict: VerdictEnum,
          roastComment: string,
          issues: Array<{
            severity: IssueSeverityEnum,
            title: string,
            description: string,
          }>,
          improvedCode: string | null,
        }
        │
        ▼
[Drizzle — insert]
  1. INSERT INTO roasts (...)
  2. INSERT INTO roast_issues (...) com order derivado do index do array
  3. Retorna roast.id
        │
        ▼
[redirect → /roast/[id]]
  └── busca roast + issues pelo id
  └── renderiza Screen 2 (Roast Results)
  └── roast já aparece no leaderboard automaticamente
```

---

## TODOs de Implementação

### 1. Dependências

```bash
# Drizzle
pnpm add drizzle-orm postgres
pnpm add -D drizzle-kit

# Vercel AI SDK + provider (escolher um)
pnpm add ai
pnpm add @ai-sdk/openai      # ou @ai-sdk/anthropic, @ai-sdk/google, etc.

# Validação do structured output
pnpm add zod                 # provavelmente já está no projeto via ai SDK
```

### 2. Estrutura de arquivos

```
src/
  db/
    index.ts           # client Drizzle (singleton com postgres driver)
    schema.ts          # definição das tabelas e enums
  app/
    actions/
      roast.ts         # server action principal
    roast/
      [id]/
        page.tsx       # Screen 2 — Roast Results
  lib/
    ai/
      roast-schema.ts  # schema Zod para o structured output da IA
      prompt.ts        # templates de prompt (normal vs roast mode)
drizzle.config.ts
docker-compose.yml
.env.example
```

### 3. `src/db/index.ts`

```ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const client = postgres(process.env.DATABASE_URL!);
export const db = drizzle(client, { schema });
```

### 4. `drizzle.config.ts`

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

### 5. Scripts no `package.json`

```json
{
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate":  "drizzle-kit migrate",
    "db:push":     "drizzle-kit push",
    "db:studio":   "drizzle-kit studio"
  }
}
```

### 6. `src/lib/ai/roast-schema.ts` (Zod schema para `generateObject`)

```ts
import { z } from "zod";

export const roastOutputSchema = z.object({
  score: z.number().min(0).max(10),
  verdict: z.enum([
    "needs_serious_help",
    "bad_practices",
    "mediocre",
    "decent",
    "clean_code",
  ]),
  roastComment: z.string(),
  issues: z
    .array(
      z.object({
        severity: z.enum(["critical", "warning", "good"]),
        title: z.string().max(120),
        description: z.string(),
      })
    )
    .min(1)
    .max(6),
  improvedCode: z.string().nullable(),
});

export type RoastOutput = z.infer<typeof roastOutputSchema>;
```

### 7. `src/app/actions/roast.ts` (server action)

```ts
"use server";

import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai"; // trocar pelo provider escolhido
import { db } from "@/db";
import { roasts, roastIssues } from "@/db/schema";
import { roastOutputSchema } from "@/lib/ai/roast-schema";
import { buildPrompt } from "@/lib/ai/prompt";
import { redirect } from "next/navigation";
import type { SupportedLanguage } from "@/lib/detect-language";

export async function submitRoast(
  code: string,
  language: SupportedLanguage,
  roastMode: boolean
) {
  const { object } = await generateObject({
    model: openai("gpt-4o-mini"), // substituível pelo provider/modelo
    schema: roastOutputSchema,
    prompt: buildPrompt(code, language, roastMode),
  });

  const lineCount = code.split("\n").length;

  const [roast] = await db
    .insert(roasts)
    .values({
      code,
      language,
      lineCount,
      roastMode,
      score: object.score,
      verdict: object.verdict,
      roastComment: object.roastComment,
      improvedCode: object.improvedCode,
    })
    .returning({ id: roasts.id });

  if (object.issues.length > 0) {
    await db.insert(roastIssues).values(
      object.issues.map((issue, i) => ({
        roastId: roast.id,
        severity: issue.severity,
        title: issue.title,
        description: issue.description,
        order: i,
      }))
    );
  }

  redirect(`/roast/${roast.id}`);
}
```

### 8. Ordem de execução (primeira vez)

```bash
# 1. Subir o banco
docker compose up -d

# 2. Copiar .env
cp .env.example .env.local

# 3. Gerar migrations
pnpm db:generate

# 4. Rodar migrations
pnpm db:migrate

# 5. (opcional) Abrir Drizzle Studio para inspecionar
pnpm db:studio
```

---

## Questões em Aberto

- **Provider de IA**: qual usar em produção? OpenAI, Anthropic? A arquitetura com Vercel AI SDK suporta trocar com uma linha.
- **Rate limiting / abuse**: submissões anônimas sem limite podem virar problema em produção — fora do escopo desta spec.
- **Paginação do leaderboard**: a query atual não tem paginação — a implementar quando a tela `/leaderboard` for construída.
- **Rota `/roast/[id]`**: precisa ser criada (Screen 2 do design ainda não existe como rota no app).
- **`improvedCode` sempre presente?** Depende do modelo — o schema Zod permite `null`. O diff na Screen 2 só é exibido se `improvedCode !== null`.
