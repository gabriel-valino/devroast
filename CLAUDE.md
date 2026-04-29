# devroast

Code roasting app — users paste code and get brutally honest feedback.

## Stack

- **Framework**: Next.js 16 (App Router, React 19)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + Tailwind Variants
- **Font**: JetBrains Mono (monospace-first design)
- **Linting/Formatting**: Biome (tabs, double quotes, import sorting)
- **Syntax Highlighting**: Shiki (server) + CodeMirror 6 (client editor)
- **Package Manager**: pnpm

## Commands

- `pnpm dev` — dev server
- `pnpm build` — production build
- `pnpm check` — biome lint + format

## Project Structure

```
src/
  app/           # Pages (App Router)
  components/ui/ # Reusable UI primitives
  lib/           # Utilities (cn helper)
```

## Patterns

- **Composition over props**: UI components with internal sections use compound subcomponents (e.g. `Toggle` + `ToggleLabel`, `CodeBlock` + `CodeBlockHeader`, `Card` + `CardTitle` + `CardDescription`). Don't add `title`/`label`/`description` props — create subcomponents.
- **Styling**: Use `cn()` from `src/lib/utils.ts` for conditional classes. Use Tailwind Variants (`tv()`) for multi-variant components.
- **Server vs Client**: Default to server components. Only add `"use client"` when interactivity is needed.
- **Theme**: Dark-first. Colors use CSS custom properties defined in `globals.css` (e.g. `--bg-page`, `--text-primary`, `--border-primary`).

## Data Fetching

- **ISR**: Pages with data use `export const revalidate = 60` at the top. Avoid `force-dynamic` unless truly necessary.
- **tRPC + Suspense**: Prefetch on the server (`await prefetch(trpc.x.y.queryOptions())`), wrap the client tree in `<HydrateClient>`, use `useSuspenseQuery` in client components. See `src/trpc/AGENTS.md`.
- **Suspense boundaries**: Always pair a Suspense boundary with a skeleton fallback. Export both `ComponentName` and `ComponentNameSkeleton` from the same file. The skeleton must match the real component's dimensions exactly to prevent layout shift.

## Lazy Loading

Heavy client-only dependencies (CodeMirror, chart libs, etc.) must be lazy-loaded:

1. Create a thin client component that owns the state and controls (`"use client"`).
2. Inside it, use `next/dynamic(() => import(...), { ssr: false, loading: () => <Skeleton /> })` for the heavy part only.
3. The skeleton must replicate the final layout precisely (same height, same structural elements).
4. Controls that don't depend on the lazy chunk (buttons, toggles) stay outside the dynamic import so they SSR normally.
