import type { Metadata } from "next";
import type { BundledLanguage } from "shiki";

import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";
import { DiffLine } from "@/components/ui/diff-line";
import { ScoreRing } from "@/components/ui/score-ring";

type Severity = "critical" | "warning" | "good";
type Verdict =
	| "needs_serious_help"
	| "bad_practices"
	| "mediocre"
	| "decent"
	| "clean_code";

const VERDICT_SEVERITY: Record<Verdict, Severity> = {
	needs_serious_help: "critical",
	bad_practices: "warning",
	mediocre: "warning",
	decent: "good",
	clean_code: "good",
};

interface Issue {
	severity: Severity;
	title: string;
	description: string;
}

interface RoastResult {
	score: number;
	verdict: Verdict;
	roastComment: string;
	language: BundledLanguage;
	lineCount: number;
	code: string;
	issues: Issue[];
	improvedCode: string;
}

const STATIC_ROAST: RoastResult = {
	score: 3.5,
	verdict: "needs_serious_help",
	roastComment:
		'"this code looks like it was written during a power outage... in 2005."',
	language: "javascript",
	lineCount: 7,
	code: `function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price;
  }

  return total;
}`,
	issues: [
		{
			severity: "critical",
			title: "using var instead of const/let",
			description:
				"var is function-scoped and leads to hoisting bugs. use const by default, let when reassignment is needed.",
		},
		{
			severity: "warning",
			title: "imperative loop pattern",
			description:
				"for loops are verbose and error-prone. use .reduce() or .map() for cleaner, functional transformations.",
		},
		{
			severity: "good",
			title: "clear naming conventions",
			description:
				"calculateTotal and items are descriptive, self-documenting names that communicate intent without comments.",
		},
		{
			severity: "good",
			title: "single responsibility",
			description:
				"the function does one thing well — calculates a total. no side effects, no mixed concerns, no hidden complexity.",
		},
	],
	improvedCode: `function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}`,
};

function IssueCard({ issue }: { issue: Issue }) {
	return (
		<div className="flex flex-1 flex-col gap-3 border border-border-primary p-5">
			<Badge variant={issue.severity} size="sm">
				{issue.severity}
			</Badge>
			<p className="font-mono font-medium text-[13px] text-text-primary">
				{issue.title}
			</p>
			<p className="font-sans text-[12px] text-text-secondary leading-relaxed">
				{issue.description}
			</p>
		</div>
	);
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ id: string }>;
}): Promise<Metadata> {
	const { id } = await params;
	return {
		title: "roast_results | devroast",
		description: `Code roast results for submission ${id}. See the score, issues, and suggested improvements.`,
	};
}

export default async function RoastPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	await params;
	const roast = STATIC_ROAST;
	const verdictSeverity = VERDICT_SEVERITY[roast.verdict];

	return (
		<main className="flex flex-col items-center px-20 py-10">
			<div className="flex w-full max-w-[1280px] flex-col gap-10">
				{/* Score Hero */}
				<section className="flex items-center gap-12">
					<ScoreRing value={roast.score} />

					<div className="flex flex-col gap-4">
						<Badge variant={verdictSeverity} size="md">
							verdict: {roast.verdict}
						</Badge>

						<p className="font-sans text-[20px] text-text-primary leading-relaxed">
							{roast.roastComment}
						</p>

						<div className="flex items-center gap-4 font-mono text-[12px] text-text-tertiary">
							<span>lang: {roast.language}</span>
							<span>·</span>
							<span>{roast.lineCount} lines</span>
						</div>

						<div>
							<button
								type="button"
								className="border border-border-primary px-4 py-2 text-[12px] text-text-primary transition-colors hover:bg-bg-elevated"
							>
								$ share_roast
							</button>
						</div>
					</div>
				</section>

				<div className="h-px bg-border-primary" />

				{/* Submitted Code */}
				<section className="flex flex-col gap-4">
					<div className="flex items-center gap-2">
						<span className="font-bold text-[14px] text-emerald-500">
							{"//"}
						</span>
						<span className="font-bold text-[14px] text-text-primary">
							your_submission
						</span>
					</div>
					<CodeBlock code={roast.code} lang={roast.language} />
				</section>

				<div className="h-px bg-border-primary" />

				{/* Detailed Analysis */}
				<section className="flex flex-col gap-6">
					<div className="flex items-center gap-2">
						<span className="font-bold text-[14px] text-emerald-500">
							{"//"}
						</span>
						<span className="font-bold text-[14px] text-text-primary">
							detailed_analysis
						</span>
					</div>

					<div className="flex flex-col gap-5">
						<div className="flex gap-5">
							{roast.issues.slice(0, 2).map((issue) => (
								<IssueCard key={issue.title} issue={issue} />
							))}
						</div>
						<div className="flex gap-5">
							{roast.issues.slice(2, 4).map((issue) => (
								<IssueCard key={issue.title} issue={issue} />
							))}
						</div>
					</div>
				</section>

				<div className="h-px bg-border-primary" />

				{/* Suggested Fix */}
				<section className="flex flex-col gap-6">
					<div className="flex items-center gap-2">
						<span className="font-bold text-[14px] text-emerald-500">
							{"//"}
						</span>
						<span className="font-bold text-[14px] text-text-primary">
							suggested_fix
						</span>
					</div>

					<div className="overflow-hidden border border-border-primary bg-bg-input">
						<div className="flex h-10 items-center border-border-primary border-b px-4">
							<span className="font-mono text-[12px] font-medium text-text-secondary">
								your_code.js → improved_code.js
							</span>
						</div>
						<div className="py-1">
							<DiffLine variant="context">
								{"function calculateTotal(items) {"}
							</DiffLine>
							<DiffLine variant="removed">{"  var total = 0;"}</DiffLine>
							<DiffLine variant="removed">
								{"  for (var i = 0; i < items.length; i++) {"}
							</DiffLine>
							<DiffLine variant="removed">
								{"    total = total + items[i].price;"}
							</DiffLine>
							<DiffLine variant="removed">{"  }"}</DiffLine>
							<DiffLine variant="removed">{"  return total;"}</DiffLine>
							<DiffLine variant="added">
								{"  return items.reduce((sum, item) => sum + item.price, 0);"}
							</DiffLine>
							<DiffLine variant="context">{"}"}</DiffLine>
						</div>
					</div>
				</section>
			</div>
		</main>
	);
}
