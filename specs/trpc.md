# Spec: tRPC como camada de API

## Contexto / Estado Atual

O devroast não possui nenhuma camada de API. Todas as páginas (`/`, `/leaderboard`, `/roast/[id]`) renderizam dados hardcoded. O banco Drizzle está configurado e pronto (`src/db/schema.ts`, `src/db/index.ts`), mas nada o conecta à UI.

Não existem: server actions, route handlers, React Query, Zod, ou qualquer mecanismo de busca de dados em runtime.

---

## Requisitos

1. Substituir todos os dados hardcoded por queries ao banco.
2. A submissão do formulário principal deve disparar uma mutation que chama a IA e persiste o resultado.
3. Server components devem prefetchear dados no servidor e hidratá-los para o cliente (zero loading flicker).
4. A camada de API deve ser type-safe end-to-end.

---

## Decisões Técnicas

| Abordagem | Type safety | SSR/Prefetch | Cache client | Notas |
|---|---|---|---|---|
| **tRPC + TanStack Query** | Total | Sim (prefetch+hydrate) | Sim | Escolhido |
| Server Actions | Parcial | Só mutations | Não | Sem query cache no client |
| Route Handlers + fetch | Manual | Sim | Manual | Boilerplate alto, sem inferência de tipo |

**tRPC** é escolhido porque o projeto tem UI interativa (editor, submit) combinada com server components — o padrão `prefetch → HydrateClient → useSuspenseQuery` resolve ambos sem duplicação.

**`superjson` como transformer**: o campo `createdAt` é um `Date`. Sem o transformer, o JSON default serializa como string e perde o tipo.

**Paginação por offset** no leaderboard: dados imutáveis pós-criação, paginação sequencial simples — offset é suficiente.

---

## Dependências

```bash
pnpm add @trpc/server @trpc/client @trpc/tanstack-react-query @tanstack/react-query zod superjson server-only client-only
```

---

## Arquitetura

### Novos arquivos

```
src/
  trpc/
    init.ts              # initTRPC, createTRPCContext, baseProcedure
    query-client.ts      # makeQueryClient com dehydration config
    client.tsx           # "use client" — TRPCProvider, useTRPC
    server.tsx           # "server-only" — trpc proxy, HydrateClient, prefetch
    routers/
      _app.ts            # appRouter + AppRouter type
      roast.ts           # roast.submit, roast.getById
      leaderboard.ts     # leaderboard.list
      stats.ts           # stats.overview
  app/
    api/trpc/[trpc]/
      route.ts           # fetchRequestHandler (GET + POST)
```

### `src/trpc/init.ts`

```ts
import { initTRPC } from "@trpc/server"
import { cache } from "react"
import superjson from "superjson"
import { db } from "@/db"

export const createTRPCContext = cache(async () => {
	return { db }
})

const t = initTRPC.context<typeof createTRPCContext>().create({
	transformer: superjson,
})

export const createCallerFactory = t.createCallerFactory
export const createTRPCRouter = t.router
export const baseProcedure = t.procedure
```

> O contexto só expõe `db`. Sem autenticação, sem headers por enquanto.

### `src/trpc/query-client.ts`

```ts
import {
	QueryClient,
	defaultShouldDehydrateQuery,
} from "@tanstack/react-query"

export function makeQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: { staleTime: 60 * 1000 },
			dehydrate: {
				shouldDehydrateQuery: (query) =>
					defaultShouldDehydrateQuery(query) ||
					query.state.status === "pending",
			},
		},
	})
}
```

### `src/trpc/client.tsx`

```tsx
"use client"

import {
	QueryClient,
	QueryClientProvider,
} from "@tanstack/react-query"
import { createTRPCClient, httpBatchLink } from "@trpc/client"
import { createTRPCContext } from "@trpc/tanstack-react-query"
import superjson from "superjson"
import { useState } from "react"
import { makeQueryClient } from "./query-client"
import type { AppRouter } from "./routers/_app"

export const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>()

let browserQueryClient: QueryClient | undefined

function getQueryClient() {
	if (typeof window === "undefined") return makeQueryClient()
	if (!browserQueryClient) browserQueryClient = makeQueryClient()
	return browserQueryClient
}

export function TRPCReactProvider({ children }: { children: React.ReactNode }) {
	const queryClient = getQueryClient()
	const [trpcClient] = useState(() =>
		createTRPCClient<AppRouter>({
			links: [
				httpBatchLink({
					url: "/api/trpc",
					transformer: superjson,
				}),
			],
		}),
	)

	return (
		<QueryClientProvider client={queryClient}>
			<TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
				{children}
			</TRPCProvider>
		</QueryClientProvider>
	)
}
```

### `src/trpc/server.tsx`

```tsx
import "server-only"
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { cache } from "react"
import { createTRPCContext } from "./init"
import { makeQueryClient } from "./query-client"
import { appRouter } from "./routers/_app"

export const getQueryClient = cache(makeQueryClient)

export const trpc = createTRPCOptionsProxy({
	ctx: createTRPCContext,
	router: appRouter,
	queryClient: getQueryClient,
})

export const caller = appRouter.createCaller(createTRPCContext)

export function HydrateClient({ children }: { children: React.ReactNode }) {
	const queryClient = getQueryClient()
	return (
		<HydrationBoundary state={dehydrate(queryClient)}>
			{children}
		</HydrationBoundary>
	)
}

export function prefetch<T extends ReturnType<typeof trpc[keyof typeof trpc]["queryOptions"]>>(queryOptions: T) {
	const queryClient = getQueryClient()
	return queryClient.prefetchQuery(queryOptions)
}
```

### `src/app/api/trpc/[trpc]/route.ts`

```ts
import { fetchRequestHandler } from "@trpc/server/adapters/fetch"
import { appRouter } from "@/trpc/routers/_app"
import { createTRPCContext } from "@/trpc/init"

const handler = (req: Request) =>
	fetchRequestHandler({
		endpoint: "/api/trpc",
		req,
		router: appRouter,
		createContext: createTRPCContext,
	})

export { handler as GET, handler as POST }
```

---

## Procedures

### Constante compartilhada de linguagens

Extrair de `src/db/schema.ts` para evitar duplicação com `src/lib/detect-language.ts` e os schemas Zod:

```ts
// src/db/schema.ts
export const SUPPORTED_LANGUAGES = [
	"javascript", "typescript", "python", "rust", "go",
	"java", "cpp", "sql", "html", "css", "php",
	"ruby", "shell", "json", "yaml",
] as const

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number]

export const supportedLanguageEnum = pgEnum("supported_language", SUPPORTED_LANGUAGES)
```

### Adicionar `relations()` ao schema

Necessário para queries relacionais do Drizzle (`db.query.*`):

```ts
// src/db/schema.ts
import { relations } from "drizzle-orm"

export const roastsRelations = relations(roasts, ({ many }) => ({
	issues: many(roastIssues),
}))

export const roastIssuesRelations = relations(roastIssues, ({ one }) => ({
	roast: one(roasts, { fields: [roastIssues.roastId], references: [roasts.id] }),
}))
```

### `roast.submit` (mutation)

```ts
roastRouter.submit = baseProcedure
	.input(z.object({
		code: z.string().min(1).max(50_000),
		language: z.enum(SUPPORTED_LANGUAGES),
		roastMode: z.boolean(),
	}))
	.mutation(async ({ ctx, input }) => {
		// 1. Chama IA (ver specs/ai.md — placeholder por enquanto)
		const aiResult = await generateRoast(input.code, input.language, input.roastMode)

		// 2. Persiste
		const lineCount = input.code.split("\n").length
		const [roast] = await ctx.db.insert(roasts)
			.values({ ...input, lineCount, ...aiResult })
			.returning({ id: roasts.id })

		await ctx.db.insert(roastIssues)
			.values(aiResult.issues.map((issue, i) => ({ ...issue, roastId: roast.id, order: i })))

		return { id: roast.id }
	})
```

### `roast.getById` (query)

```ts
roastRouter.getById = baseProcedure
	.input(z.object({ id: z.string().uuid() }))
	.query(async ({ ctx, input }) => {
		const roast = await ctx.db.query.roasts.findFirst({
			where: eq(roasts.id, input.id),
			with: { issues: { orderBy: [asc(roastIssues.order)] } },
		})
		if (!roast) throw new TRPCError({ code: "NOT_FOUND" })
		return roast
	})
```

### `leaderboard.list` (query)

```ts
leaderboardRouter.list = baseProcedure
	.input(z.object({
		limit: z.number().int().min(1).max(50).default(10),
		cursor: z.number().int().min(0).default(0),
	}))
	.query(async ({ ctx, input }) => {
		const items = await ctx.db.select()
			.from(roasts)
			.orderBy(asc(roasts.score))
			.limit(input.limit)
			.offset(input.cursor)

		return {
			items,
			nextCursor: items.length === input.limit ? input.cursor + input.limit : null,
		}
	})
```

### `stats.overview` (query)

```ts
statsRouter.overview = baseProcedure
	.query(async ({ ctx }) => {
		const [result] = await ctx.db.select({
			totalRoasts: count(),
			avgScore: avg(roasts.score),
		}).from(roasts)

		return {
			totalRoasts: result.totalRoasts,
			avgScore: Number(result.avgScore ?? 0),
		}
	})
```

---

## Fluxo de Dados

```
Server Component (page.tsx)
  └── prefetch(trpc.*.queryOptions())    # popula QueryClient no servidor
  └── <HydrateClient>                   # serializa estado para o cliente
        └── <ClientComponent />

Client Component
  └── useTRPC()                          # acessa o proxy tRPC
  └── useSuspenseQuery(trpc.*.queryOptions())  # data já disponível (sem loading)
  └── useMutation(trpc.*.mutationOptions())    # para submit
```

---

## Integração por Página

### `src/app/layout.tsx` — envolver com TRPCReactProvider
```tsx
import { TRPCReactProvider } from "@/trpc/client"

// body:
<TRPCReactProvider>{children}</TRPCReactProvider>
```

### `/` — home page
A página deve ser dividida:
- `src/app/page.tsx` → server component, prefetcha `stats.overview` e `leaderboard.list`
- `src/components/roast-form.tsx` → `"use client"`, editor + submit com `useMutation`
- `src/components/home-stats.tsx` → `"use client"`, usa `useSuspenseQuery(trpc.stats.overview.queryOptions())`
- `src/components/home-leaderboard.tsx` → `"use client"`, usa `useSuspenseQuery(trpc.leaderboard.list.queryOptions(...))`

### `/leaderboard`
- `src/app/leaderboard/page.tsx` → prefetcha `leaderboard.list`, retorna `<HydrateClient><LeaderboardList /></HydrateClient>`
- `src/components/leaderboard-list.tsx` → `"use client"`, `useSuspenseQuery` + paginação

### `/roast/[id]`
- `src/app/roast/[id]/page.tsx` → prefetcha `roast.getById({ id })`, retorna `<HydrateClient><RoastDetail /></HydrateClient>`
- `generateMetadata` usa `caller.roast.getById({ id })` diretamente
- `src/components/roast-detail.tsx` → `"use client"`, `useSuspenseQuery`

---

## Plano de Implementação

### Fase 1 — Dependências + infra
1. Instalar dependências
2. Extrair `SUPPORTED_LANGUAGES` e adicionar `relations()` em `src/db/schema.ts`
3. Criar `src/trpc/init.ts`, `query-client.ts`, `client.tsx`, `server.tsx`

### Fase 2 — Routers + HTTP handler
4. Criar `src/trpc/routers/stats.ts` (mais simples, sem input)
5. Criar `src/trpc/routers/leaderboard.ts`
6. Criar `src/trpc/routers/roast.ts` (submit como placeholder, getById real)
7. Criar `src/trpc/routers/_app.ts`
8. Criar `src/app/api/trpc/[trpc]/route.ts`

### Fase 3 — Provider
9. Adicionar `TRPCReactProvider` ao `src/app/layout.tsx`

### Fase 4 — Migrar páginas
10. `/leaderboard` — migração mais simples (server prefetch → client suspense)
11. `/roast/[id]` — extrair `RoastDetail` como client component
12. `/` — extrair `RoastForm`, `HomeStats`, `HomeLeaderboard` como client components

---

## Questões em Aberto

- **`roast.submit` depende da spec de IA**: implementar com mock (retornar dados estáticos) para testar o pipeline completo antes da IA estar pronta. Ver `specs/drizzle.md` para o schema Zod de output esperado.
- **Rate limiting**: submissões anônimas sem limite — fora do escopo desta spec.
- **Streaming para mutations longas**: a geração de IA pode levar 5–15s. Para v1, spinner simples é suficiente. Streaming é otimização futura.
- **`SupportedLanguage` em `src/lib/detect-language.ts`**: após extrair a constante para o schema, re-exportar de lá para manter a API existente (`import type { SupportedLanguage } from "@/lib/detect-language"`).
