import { cacheLife } from "next/cache";
import Link from "next/link";
import { CodeBlock } from "@/components/ui/code-block";
import { CodeCollapsible } from "@/components/ui/code-collapsible";
import { caller } from "@/trpc/server";

export async function HomeLeaderboard() {
	"use cache";
	cacheLife("hours");
	const { entries, totalRoasts } = await caller.stats.shameLeaderboard();

	return (
		<>
			<div className="flex flex-col gap-4">
				{entries.map((entry, index) => {
					const rank = index + 1;
					return (
						<div
							key={entry.id}
							className="overflow-hidden border border-border-primary"
						>
							<div className="flex h-10 items-center justify-between border-border-primary border-b px-4">
								<div className="flex items-center gap-4">
									<div className="flex items-center gap-1.5">
										<span className="text-[12px] text-text-tertiary">#</span>
										<span
											className={`font-bold text-[13px] ${rank === 1 ? "text-amber-500" : "text-text-secondary"}`}
										>
											{rank}
										</span>
									</div>
									<div className="flex items-center gap-1.5">
										<span className="text-[12px] text-text-tertiary">
											score:
										</span>
										<span className="font-bold text-[13px] text-red-500">
											{entry.score.toFixed(1)}
										</span>
									</div>
								</div>
								<div className="flex items-center gap-3">
									<span className="text-[12px] text-text-secondary">
										{entry.language}
									</span>
									<span className="text-[12px] text-text-tertiary">
										{entry.lineCount} lines
									</span>
								</div>
							</div>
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

			<p className="text-center font-sans text-[12px] text-text-tertiary">
				showing top 3 of {totalRoasts} ·{" "}
				<Link
					href="/leaderboard"
					className="transition-colors hover:text-text-primary"
				>
					view full leaderboard &gt;&gt;
				</Link>
			</p>
		</>
	);
}

export function HomeLeaderboardSkeleton() {
	return (
		<>
			<div className="flex flex-col gap-4">
				{[1, 2, 3].map((rank) => (
					<div
						key={rank}
						className="overflow-hidden border border-border-primary"
					>
						<div className="flex h-10 items-center justify-between border-border-primary border-b px-4">
							<div className="flex items-center gap-4">
								<span className="inline-block h-3 w-6 animate-pulse rounded-sm bg-bg-elevated" />
								<span className="inline-block h-3 w-12 animate-pulse rounded-sm bg-bg-elevated" />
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

			<p className="h-4 text-center">
				<span className="inline-block h-3 w-48 animate-pulse rounded-sm bg-bg-elevated" />
			</p>
		</>
	);
}
