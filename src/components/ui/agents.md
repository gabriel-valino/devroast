# UI Components — Authoring Guide

This folder holds **generic, reusable visual primitives** (Button, Input, Card, Badge, etc.) shared across pages. Feature-specific components live elsewhere. Every new primitive added here must follow the conventions below and register itself in the **Component Registry** at the end of this file.

---

## Stack

- **Tailwind CSS v4** — design tokens declared in `src/app/globals.css` (`@theme` + `:root` / `.dark`). Prefer semantic tokens (`bg-primary`, `text-foreground`, `border-border-focus`) over raw palette classes when a semantic equivalent exists.
- **`tailwind-variants`** (`tv`) — declarative variant API.
- **`cn()`** from `@/lib/utils` — merges classes (`clsx` + `tailwind-merge`), so consumer-provided `className` always wins.
- **Fonts**: only `JetBrains Mono` (via `next/font`, `--font-mono`). `--font-sans` uses the system stack. Use the default Tailwind `font-mono` / `font-sans` utilities — never custom `font-primary` / `font-secondary` classes.

## File & naming conventions

- One component per file, **kebab-case** filename (`button.tsx`, `text-field.tsx`).
- **Named exports only.** Never `export default`.
- Export the component and its `tv` recipe aliased as `<name>Variants` (e.g. `buttonVariants`) for composition.
- Props interface named `<Name>Props` and exported.

## Component structure

1. Define the recipe with `tv({ base, variants, defaultVariants })`.
2. Derive variant props via `VariantProps<typeof recipe>`.
3. `Props` interface **extends the native HTML element attributes** (`ButtonHTMLAttributes<HTMLButtonElement>`, `InputHTMLAttributes<HTMLInputElement>`, `HTMLAttributes<HTMLDivElement>`, ...) **and** the variant props.
4. Spread `...props` onto the underlying element.
5. Merge classes with `cn(recipe({ ...variants }), className)`.
6. Provide safe DOM defaults when needed (e.g. `type = "button"` on `<button>`).

## Variant conventions

- **Pull variants from the Pencil design** (`/Users/biel/Downloads/design-devroast.pen`) by default. Don't invent variants that aren't in the design **unless** they are documented as a **DS extension** in the registry, with a rationale (e.g. `danger` doesn't exist in Pencil but is required for destructive UX).
- Axes are component-specific. Keep the API minimal — a `variant` axis is usually enough. Only add `size` / `rounded` when the design has that variation or the DS explicitly extends it.
- Corners are sharp by default in this project (no `rounded-*` unless the design explicitly shows it).
- Interactive primitives must include in `base`:

  ```
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60
  disabled:pointer-events-none disabled:opacity-50
  ```

## Template

```tsx
import type { ButtonHTMLAttributes } from "react";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@/lib/utils";

const example = tv({
	base: "inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:pointer-events-none disabled:opacity-50",
	variants: {
		variant: {
			primary: "bg-emerald-500 text-neutral-950 hover:bg-emerald-400",
			secondary: "border border-[#2A2A2A] text-neutral-50 hover:bg-neutral-900",
		},
	},
	defaultVariants: { variant: "primary" },
});

type ExampleVariants = VariantProps<typeof example>;

export interface ExampleProps
	extends ButtonHTMLAttributes<HTMLButtonElement>,
		ExampleVariants {}

export function Example({
	className,
	variant,
	type = "button",
	...props
}: ExampleProps) {
	return (
		<button
			type={type}
			className={cn(example({ variant }), className)}
			{...props}
		/>
	);
}

export { example as exampleVariants };
```

## Checklist for every new component

- [ ] File lives in `src/components/ui/` with a kebab-case name.
- [ ] Named exports only — no `export default`.
- [ ] Props interface extends the correct native HTML attributes.
- [ ] `tv()` recipe with sensible `defaultVariants`, variants pulled from the Pencil design.
- [ ] Classes merged via `cn(recipe(...), className)`.
- [ ] `...props` spread onto the root element.
- [ ] Semantic tokens from `globals.css` used where available.
- [ ] `focus-visible` + `disabled` styles in `base` (interactive elements).
- [ ] Recipe exported as `<name>Variants`.
- [ ] **Registered in the Component Registry below.**
- [ ] **Added to `src/app/examples/page.tsx`** with a section covering every variant, size and state.
- [ ] `pnpm check` passes (biome formatting + lint).

---

## Component Registry

Every component lives here with its variant axes and the possible values. When adding or changing a component:

1. Update/insert its entry below.
2. Mirror the change in `src/app/examples/page.tsx`.

### `Button` (`button.tsx`)

Source in design: `primaryBtn`, `secondaryBtn`, `linkBtn` frames (Pencil). `danger` and the `size` axis are **DS extensions** (not in Pencil) — added because destructive UX requires a dedicated variant and sizing flexibility is a common need.

| Axis      | Values                                              | Default   |
| --------- | --------------------------------------------------- | --------- |
| `variant` | `primary` · `secondary` · `link` · `danger` ✱       | `primary` |
| `size` ✱  | `sm` · `md` · `lg`                                  | `lg`      |

✱ DS extension (not in Pencil).

Visual specs:

- **variant/primary** — `bg-emerald-500` (`#10B981`), `text-neutral-950`, `hover:bg-emerald-400`.
- **variant/secondary** — transparent, `text-neutral-50`, border `#2A2A2A`, `hover:bg-neutral-900`.
- **variant/link** — transparent, `text-neutral-500`, border `#2A2A2A`, `hover:text-neutral-300`.
- **variant/danger** ✱ — `bg-red-500` (`#EF4444` → token `--red-accent`), `text-white`, `hover:bg-red-400`.
- **size/sm** — `px-3 py-1.5 text-xs`.
- **size/md** — `px-4 py-2 text-xs`.
- **size/lg** — `px-6 py-2.5 text-[13px] font-medium` (matches the original Pencil primary).

States: `default`, `hover`, `focus-visible` (emerald ring), `disabled` (50% opacity, no pointer events). Corners are sharp (no `rounded-*`).

### `Badge` (`badge.tsx`)

Source in design: `criticalBadge`, `warningBadge`, `goodBadge`, `verdictBadge` (Pencil). `verdictBadge` was merged into `variant=critical + size=md`.

| Axis      | Values                              | Default |
| --------- | ----------------------------------- | ------- |
| `variant` | `critical` · `warning` · `good`     | `good`  |
| `size`    | `sm` (12px) · `md` (13px)           | `sm`    |

- Render: `<span>` com bolinha (`size-2`, `rounded-full`) + label. Cor da bolinha e do texto compartilham o mesmo token por variante (`red-500` / `amber-500` / `emerald-500`).

### `Toggle` (`toggle.tsx`)

Source in design: `toggleOn`, `toggleOff` (Pencil). Construído em cima de `@base-ui-components/react/switch`.

- Props: `Switch.Root.Props` + `label?: ReactNode`.
- Client component (`"use client"`) por causa da interatividade do base-ui.
- Visual: track `40×22`, knob `16px`, `rounded-full`. `data-checked` → `bg-emerald-500` + knob preto deslizado. Label muda de `text-text-secondary` → `text-emerald-500` via `peer-data-checked`.
- Gera `id` via `useId` para associar `<label htmlFor>` com o switch quando `label` é passada.

### `Card` (`card.tsx`)

Source in design: `analysisCard` (Pencil). Container simples — o design system compõe o cabeçalho com `<Badge />`, não é embutido no `Card`.

- Exports: `Card`, `CardHeader`, `CardTitle`, `CardDescription`.
- `Card`: `border border-border-primary p-5 gap-3`, layout vertical.
- `CardHeader`: flex row (`items-center gap-2`) para agrupar o `<Badge>` / marcadores no topo do card (equivalente ao `cardHeader` do Pencil).
- `CardTitle`: `<h3>`, `text-[13px] text-text-primary leading-tight`.
- `CardDescription`: `<p>`, `text-[12px] text-text-secondary leading-[1.5]`.
- Largura no Pencil é `480px` — o consumidor aplica via `className` (p. ex. `w-[480px] max-w-full`).

### `CodeBlock` (`code-block.tsx`)

Source in design: `codeEditor` (Pencil). **Server component** (`import "server-only"`) — usa `shiki.codeToHtml` no servidor, renderiza HTML pronto.

- Props: `code: string`, `lang: BundledLanguage`, `fileName?: string`, `showLineNumbers?: boolean` (default `true`).
- Tema fixo: `vesper`.
- Header opcional com "traffic lights" (red/amber/emerald) e nome do arquivo.
- Não pode ser importado em client component; se precisar, crie um wrapper server component.

### `DiffLine` (`diff-line.tsx`)

Source in design: `diffRemoved`, `diffAdded`, `diffContext` (Pencil).

| Axis      | Values                            | Default   |
| --------- | --------------------------------- | --------- |
| `variant` | `added` · `removed` · `context`   | `context` |

- Render: `<div>` com prefixo (`+` / `-` / espaço) + `whitespace-pre` no código. Fundos `#0A1A0F` (added) / `#1A0A0A` (removed) / transparente (context).

### `Table` (`table.tsx`)

Source in design: `leaderboardRow` (Pencil) — **DS extension**: o design só tem uma row app-specific, mas extraímos primitivos genéricos de tabela.

- Exports: `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`.
- Todos passam props HTML nativas do elemento correspondente (`<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`).
- Estilo: fonte mono, `text-[13px]`, rows com `border-b border-border-primary` e `hover:bg-bg-surface`, células `px-5 py-4`, `TableHead` em uppercase `text-tertiary`.

### `ScoreRing` (`score-ring.tsx`)

Source in design: `scoreRingContainer` (Pencil). Anel de progresso com gradiente angular.

| Prop    | Tipo     | Default | Descrição                       |
| ------- | -------- | ------- | ------------------------------- |
| `value` | `number` | —       | Valor exibido e percentual      |
| `max`   | `number` | `10`    | Valor máximo (denominador)      |
| `size`  | `number` | `180`   | Diâmetro em px                  |

- Render: `conic-gradient` (`#10B981` → `#F59E0B`) mascarado em anel de 4px. Fundo `#2A2A2A` (border-primary). Centro com `value` 48px bold + `/max` 16px tertiary.
- Server component (sem interatividade).

<!-- Add new components below using the same layout. -->
