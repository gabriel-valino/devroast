# tRPC

Infraestrutura tRPC v11 + TanStack Query para Next.js App Router.

## Estrutura

```
src/trpc/
  init.ts          # createTRPCContext, initTRPC, baseProcedure
  query-client.ts  # makeQueryClient (staleTime 60s, dehydration config)
  client.tsx       # TRPCReactProvider, useTRPC hook  ["use client"]
  server.tsx       # HydrateClient, prefetch, caller  [server-only]
  routers/
    _app.ts        # appRouter — agrega todos os sub-routers
    stats.ts       # exemplo de router implementado
```

## Adicionando um novo router

1. Crie `src/trpc/routers/<nome>.ts` exportando um router via `createTRPCRouter`.
2. Registre no `appRouter` em `routers/_app.ts`.
3. Não crie procedures avulsas fora dos routers.

```ts
// src/trpc/routers/exemplo.ts
import { z } from "zod"
import { createTRPCRouter, baseProcedure } from "@/trpc/init"
import { db } from "@/db"

export const exemploRouter = createTRPCRouter({
	list: baseProcedure
		.input(z.object({ limit: z.number().min(1).max(100).default(20) }))
		.query(async ({ input }) => {
			return db.query.minhaTabela.findMany({ limit: input.limit })
		}),
})
```

## Padrão de integração por página

### Server component (page.tsx)
```ts
export const revalidate = 60

import { HydrateClient, prefetch, trpc } from "@/trpc/server"

export default async function Page() {
	await prefetch(trpc.exemplo.list.queryOptions({ limit: 20 }))
	return (
		<HydrateClient>
			<Suspense fallback={<ComponenteSkeleton />}>
				<Componente />
			</Suspense>
		</HydrateClient>
	)
}
```

### Múltiplos prefetches (queries paralelas)

Quando a page precisar de mais de uma query, use `Promise.all` para disparar os prefetches em paralelo e não encadear awaits:

```ts
export default async function Page() {
	await Promise.all([
		prefetch(trpc.exemplo.list.queryOptions({ limit: 20 })),
		prefetch(trpc.stats.overview.queryOptions()),
	])
	// ...
}
```

### Client component
```ts
"use client"

import { useSuspenseQuery } from "@tanstack/react-query"
import { useTRPC } from "@/trpc/client"

export function Componente() {
	const trpc = useTRPC()
	const { data } = useSuspenseQuery(trpc.exemplo.list.queryOptions({ limit: 20 }))
	// ...
}
```

## Regras

- **Nunca** use `useQuery` onde `useSuspenseQuery` serve — o Suspense boundary precisa funcionar.
- Mutations (`baseProcedure.mutation`) não precisam de prefetch.
- Erros esperados (not found, forbidden) usam `TRPCError` com o código correto, não `throw new Error`.
- Inputs sempre validados com Zod no procedure — nunca confie em dados brutos.
- O `caller` em `server.tsx` é para uso interno em `generateMetadata` e server actions, não para chamadas normais de page.
