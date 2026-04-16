import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { CodeBlock, CodeBlockHeader } from "@/components/ui/code-block";
import { DiffLine } from "@/components/ui/diff-line";
import { ScoreRing } from "@/components/ui/score-ring";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Toggle, ToggleLabel } from "@/components/ui/toggle";

const buttonVariants = ["primary", "secondary", "link", "danger"] as const;
const buttonSizes = ["sm", "md", "lg"] as const;
const badgeVariants = ["critical", "warning", "good"] as const;

const sampleCode = `function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price;
  }
  return total;
}`;

export default function ExamplesPage() {
	return (
		<main className="min-h-screen bg-bg-page px-10 py-16 text-text-primary">
			<div className="mx-auto max-w-5xl space-y-16">
				<header className="space-y-2">
					<h1 className="font-sans font-semibold text-3xl">UI Components</h1>
					<p className="font-sans text-text-secondary">
						Catálogo visual dos primitivos em{" "}
						<code className="text-text-primary">src/components/ui</code>. Cada
						novo componente deve ser adicionado aqui.
					</p>
				</header>

				<ComponentBlock
					title="Button"
					source="src/components/ui/button.tsx"
					description="Variantes primary/secondary/link vêm do Pencil. danger e o eixo size são extensões do DS."
				>
					<Row label="variants">
						{buttonVariants.map((variant) => (
							<Button key={variant} variant={variant}>
								$ {variant}
							</Button>
						))}
					</Row>

					<Row label="sizes">
						{buttonSizes.map((size) => (
							<Button key={size} size={size}>
								$ size_{size}
							</Button>
						))}
					</Row>

					<div className="space-y-3 border-border-primary border-t pt-6">
						<p className="font-sans text-text-secondary text-xs uppercase tracking-wider">
							matrix · variant × size
						</p>
						{buttonVariants.map((variant) => (
							<div key={variant} className="flex flex-wrap items-center gap-4">
								<span className="w-24 font-sans text-text-secondary text-xs">
									{variant}
								</span>
								{buttonSizes.map((size) => (
									<Button
										key={`${variant}-${size}`}
										variant={variant as ButtonProps["variant"]}
										size={size}
									>
										$ roast
									</Button>
								))}
							</div>
						))}
					</div>
				</ComponentBlock>

				<ComponentBlock
					title="Badge"
					source="src/components/ui/badge.tsx"
					description="Status pill com bolinha + label. Cores tiradas dos tokens --accent-*."
				>
					<Row label="variants">
						{badgeVariants.map((variant) => (
							<Badge key={variant} variant={variant}>
								{variant}
							</Badge>
						))}
					</Row>
					<Row label="size=md">
						<Badge variant="critical" size="md">
							needs_serious_help
						</Badge>
					</Row>
				</ComponentBlock>

				<ComponentBlock
					title="Toggle"
					source="src/components/ui/toggle.tsx"
					description="Switch estilizado em cima do @base-ui-components/react/switch."
				>
					<Row label="states">
						<Toggle defaultChecked>
							<ToggleLabel>roast mode</ToggleLabel>
						</Toggle>
						<Toggle>
							<ToggleLabel>roast mode</ToggleLabel>
						</Toggle>
					</Row>
					<Row label="disabled">
						<Toggle defaultChecked disabled>
							<ToggleLabel>roast mode</ToggleLabel>
						</Toggle>
						<Toggle disabled>
							<ToggleLabel>roast mode</ToggleLabel>
						</Toggle>
					</Row>
					<Row label="sem label">
						<Toggle defaultChecked />
						<Toggle />
					</Row>
				</ComponentBlock>

				<ComponentBlock
					title="Card"
					source="src/components/ui/card.tsx"
					description="Container genérico (border + padding). Compõe com CardTitle e CardDescription."
				>
					<Card className="w-120 max-w-full">
						<CardHeader>
							<Badge variant="critical">critical</Badge>
						</CardHeader>
						<CardTitle>using var instead of const/let</CardTitle>
						<CardDescription>
							the var keyword is function-scoped rather than block-scoped, which
							can lead to unexpected behavior and bugs. modern javascript uses
							const for immutable bindings and let for mutable ones.
						</CardDescription>
					</Card>
				</ComponentBlock>

				<ComponentBlock
					title="CodeBlock"
					source="src/components/ui/code-block.tsx"
					description="Server component. Highlight via shiki com o tema vesper."
				>
					<CodeBlock code={sampleCode} lang="javascript">
						<CodeBlockHeader>calculate.js</CodeBlockHeader>
					</CodeBlock>
					<div className="pt-4">
						<CodeBlock
							code={"const greeting = 'hi';"}
							lang="typescript"
							showLineNumbers={false}
						/>
					</div>
				</ComponentBlock>

				<ComponentBlock
					title="DiffLine"
					source="src/components/ui/diff-line.tsx"
					description="Linha de diff com prefixo + fundo de cor por tipo (added / removed / context)."
				>
					<div className="overflow-hidden border border-border-primary">
						<DiffLine variant="removed">var total = 0;</DiffLine>
						<DiffLine variant="added">const total = 0;</DiffLine>
						<DiffLine variant="context">
							for (let i = 0; i &lt; items.length; i++) {"{"}
						</DiffLine>
					</div>
				</ComponentBlock>

				<ComponentBlock
					title="Table"
					source="src/components/ui/table.tsx"
					description="Primitivos extraídos do leaderboardRow. Use com Table / TableHeader / TableBody / TableRow / TableHead / TableCell."
				>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="w-12">rank</TableHead>
								<TableHead className="w-16">score</TableHead>
								<TableHead>code</TableHead>
								<TableHead className="w-28 text-right">lang</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<TableRow>
								<TableCell className="text-text-tertiary">#1</TableCell>
								<TableCell className="font-bold text-red-500">2.1</TableCell>
								<TableCell className="truncate">
									function calculateTotal(items) {"{"} var total = 0; ...
								</TableCell>
								<TableCell className="text-right text-text-tertiary">
									javascript
								</TableCell>
							</TableRow>
							<TableRow>
								<TableCell className="text-text-tertiary">#2</TableCell>
								<TableCell className="font-bold text-amber-500">5.3</TableCell>
								<TableCell className="truncate">
									const sum = arr.reduce((a, b) =&gt; a + b, 0);
								</TableCell>
								<TableCell className="text-right text-text-tertiary">
									typescript
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				</ComponentBlock>

				<ComponentBlock
					title="ScoreRing"
					source="src/components/ui/score-ring.tsx"
					description="Anel de progresso com gradiente angular green→amber. Props: value, max, size."
				>
					<Row label="default">
						<ScoreRing value={3.5} />
					</Row>
					<Row label="variações">
						<ScoreRing value={1.2} size={120} />
						<ScoreRing value={7} size={120} />
						<ScoreRing value={10} size={120} />
					</Row>
				</ComponentBlock>
			</div>
		</main>
	);
}

function ComponentBlock({
	title,
	source,
	description,
	children,
}: {
	title: string;
	source: string;
	description?: string;
	children: ReactNode;
}) {
	return (
		<section className="space-y-4">
			<div className="space-y-1">
				<h2 className="font-sans font-semibold text-xl">{title}</h2>
				<p className="text-text-secondary text-xs">
					<code>{source}</code>
				</p>
				{description && (
					<p className="font-sans text-sm text-text-secondary">{description}</p>
				)}
			</div>
			<div className="space-y-4 rounded-lg border border-border-primary bg-bg-surface p-6">
				{children}
			</div>
		</section>
	);
}

function Row({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="flex flex-wrap items-center gap-4">
			<span className="w-32 font-sans text-text-secondary text-xs uppercase tracking-wider">
				{label}
			</span>
			{children}
		</div>
	);
}
