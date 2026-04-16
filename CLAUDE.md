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
