import { diffLines } from "diff";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { BundledLanguage } from "shiki";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";
import { DiffLine } from "@/components/ui/diff-line";
import { ScoreRing } from "@/components/ui/score-ring";
import { caller } from "@/trpc/server";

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

const LANGUAGE_TO_SHIKI: Partial<Record<string, BundledLanguage>> = {
	shell: "bash",
	cpp: "cpp",
};

function toShikiLanguage(lang: string): BundledLanguage {
	return (LANGUAGE_TO_SHIKI[lang] ?? lang) as BundledLanguage;
}

interface IssueCardProps {
	severity: Severity;
	title: string;
	description: string;
}

function IssueCard({ severity, title, description }: IssueCardProps) {
	return (
		<div className="flex flex-1 flex-col gap-3 border border-border-primary p-5">
			<Badge variant={severity} size="sm">
				{severity}
			</Badge>
			<p className="font-mono font-medium text-[13px] text-text-primary">
				{title}
			</p>
			<p className="font-sans text-[12px] text-text-secondary leading-relaxed">
				{description}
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
	const roast = await caller.roasts.getById({ id });
	if (!roast) return { title: "not found | devroast" };
	const raw = roast.score.toFixed(1);
	const scoreDisplay = raw.endsWith(".0") ? raw.slice(0, -2) : raw;
	return {
		title: `${scoreDisplay}/10 · ${roast.verdict} | devroast`,
		description: roast.roastComment,
	};
}

export default async function RoastPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;

	const roast = await caller.roasts.getById({ id });
	if (!roast) notFound();

	const verdictSeverity = VERDICT_SEVERITY[roast.verdict];
	const shikiLanguage = toShikiLanguage(roast.language);

	type DiffLineItem = { id: string; variant: "added" | "removed" | "context"; line: string };
	const diffLineItems: DiffLineItem[] = roast.improvedCode
		? diffLines(roast.code, roast.improvedCode).flatMap((part, partIdx) => {
				const variant = part.added ? "added" : part.removed ? "removed" : "context";
				return part.value
					.split("\n")
					.filter((line, i, arr) => i < arr.length - 1 || line !== "")
					.map((line, lineIdx) => ({ id: `${partIdx}-${lineIdx}`, variant, line }));
			})
		: [];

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
					<CodeBlock code={roast.code} lang={shikiLanguage} />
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

					<div className="grid grid-cols-2 gap-5">
						{roast.issues.map((issue) => (
							<IssueCard
								key={issue.id}
								severity={issue.severity}
								title={issue.title}
								description={issue.description}
							/>
						))}
					</div>
				</section>

				<div className="h-px bg-border-primary" />

				{/* Suggested Fix */}
				{roast.improvedCode && (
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
									your_code.{roast.language} → improved_code.{roast.language}
								</span>
							</div>
							<div className="py-1">
								{diffLineItems.map((item) => (
									<DiffLine key={item.id} variant={item.variant}>
										{item.line}
									</DiffLine>
								))}
							</div>
						</div>
					</section>
				)}
			</div>
		</main>
	);
}
