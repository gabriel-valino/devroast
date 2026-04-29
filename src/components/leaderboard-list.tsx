import { cacheLife } from "next/cache";
import Link from "next/link";
import type { BadgeProps } from "@/components/ui/badge";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";
import { CodeCollapsible } from "@/components/ui/code-collapsible";
import { caller } from "@/trpc/server";

type Verdict =
	| "needs_serious_help"
	| "bad_practices"
	| "mediocre"
	| "decent"
	| "clean_code";

const verdictConfig: Record<
	Verdict,
	{ label: string; variant: BadgeProps["variant"] }
> = {
	needs_serious_help: { label: "needs_serious_help", variant: "critical" },
	bad_practices: { label: "bad_practices", variant: "critical" },
	mediocre: { label: "mediocre", variant: "warning" },
	decent: { label: "decent", variant: "good" },
	clean_code: { label: "clean_code", variant: "good" },
};

export async function LeaderboardList() {
	"use cache";
	cacheLife("hours");
	const entries = await caller.stats.fullLeaderboard();

	return (
		<div className="flex flex-col gap-5">
			{entries.map((entry, index) => {
				const rank = index + 1;
				const verdict = verdictConfig[entry.verdict as Verdict];

				return (
					<div
						key={entry.id}
						className="overflow-hidden border border-border-primary"
					>
						<Link
							href={`/roast/${entry.id}`}
							className="flex h-12 items-center justify-between border-border-primary border-b px-5 transition-colors hover:bg-bg-elevated"
						>
							<div className="flex items-center gap-4">
								<div className="flex items-center gap-1.5">
									<span className="text-[13px] text-text-tertiary">#</span>
									<span
										className={`font-bold text-[13px] ${rank === 1 ? "text-amber-500" : "text-text-secondary"}`}
									>
										{rank}
									</span>
								</div>
								<div className="flex items-center gap-1.5">
									<span className="text-[12px] text-text-tertiary">score:</span>
									<span className="font-bold text-[13px] text-red-500">
										{entry.score.toFixed(1)}
									</span>
								</div>
								{verdict && (
									<Badge variant={verdict.variant} size="sm">
										{verdict.label}
									</Badge>
								)}
							</div>
							<div className="flex items-center gap-3">
								<span className="text-[12px] text-text-secondary">
									{entry.language}
								</span>
								<span className="text-[12px] text-text-tertiary">
									{entry.lineCount} lines
								</span>
							</div>
						</Link>
						<CodeCollapsible lineCount={entry.lineCount}>
							<CodeBlock
								code={entry.code}
								lang={entry.language}
								showLineNumbers={false}
								className="border-none"
							/>
						</CodeCollapsible>
					</div>
				);
			})}
		</div>
	);
}

export async function LeaderboardStats() {
	"use cache";
	cacheLife("hours");
	const { totalRoasts, avgScore } = await caller.stats.overview();

	return (
		<div className="flex items-center gap-2 font-sans text-[12px] text-text-tertiary">
			<span>{totalRoasts.toLocaleString()} submissions</span>
			<span>·</span>
			<span>avg score: {avgScore.toFixed(1)}/10</span>
		</div>
	);
}

export function LeaderboardStatsSkeleton() {
	return (
		<div className="flex items-center gap-2 text-[12px] text-text-tertiary">
			<span className="inline-block h-3 w-28 animate-pulse rounded-sm bg-bg-elevated" />
			<span>·</span>
			<span className="inline-block h-3 w-24 animate-pulse rounded-sm bg-bg-elevated" />
		</div>
	);
}

export function LeaderboardListSkeleton() {
	return (
		<div className="flex flex-col gap-5">
			{Array.from({ length: 5 }).map((_, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: skeleton list
				<div key={i} className="overflow-hidden border border-border-primary">
					<div className="flex h-12 items-center justify-between border-border-primary border-b px-5">
						<div className="flex items-center gap-4">
							<span className="inline-block h-3 w-6 animate-pulse rounded-sm bg-bg-elevated" />
							<span className="inline-block h-3 w-12 animate-pulse rounded-sm bg-bg-elevated" />
							<span className="inline-block h-3 w-24 animate-pulse rounded-sm bg-bg-elevated" />
						</div>
						<div className="flex items-center gap-3">
							<span className="inline-block h-3 w-16 animate-pulse rounded-sm bg-bg-elevated" />
							<span className="inline-block h-3 w-10 animate-pulse rounded-sm bg-bg-elevated" />
						</div>
					</div>
					<div className="flex flex-col gap-2 p-4">
						<span className="inline-block h-3 w-3/4 animate-pulse rounded-sm bg-bg-elevated" />
						<span className="inline-block h-3 w-1/2 animate-pulse rounded-sm bg-bg-elevated" />
						<span className="inline-block h-3 w-2/3 animate-pulse rounded-sm bg-bg-elevated" />
					</div>
				</div>
			))}
		</div>
	);
}
