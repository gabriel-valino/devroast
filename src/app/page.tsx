export const revalidate = 60

import Link from "next/link";
import { Suspense } from "react";
import { HomeEditor } from "@/components/home-editor";
import { HomeStats, HomeStatsSkeleton } from "@/components/home-stats";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { HydrateClient, prefetch, trpc } from "@/trpc/server";

const leaderboardData = [
	{
		rank: 1,
		score: 1.2,
		code: [
			'eval(prompt("enter code"))',
			"document.write(response)",
			"// trust the user lol",
		],
		lang: "javascript",
	},
	{
		rank: 2,
		score: 1.8,
		code: [
			"if (x == true) { return true; }",
			"else if (x == false) { return false; }",
			"else { return !false; }",
		],
		lang: "typescript",
	},
	{
		rank: 3,
		score: 2.1,
		code: ["SELECT * FROM users WHERE 1=1", "-- TODO: add authentication"],
		lang: "sql",
	},
];

export default async function HomePage() {
	await prefetch(trpc.stats.overview.queryOptions())

	return (
		<main className="flex flex-col items-center gap-8 px-10 pb-20 pt-20">
			<section className="flex flex-col items-center gap-3">
				<h1 className="flex items-center gap-3 font-bold text-4xl">
					<span className="text-emerald-500">$</span>
					<span>paste your code. get roasted.</span>
				</h1>
				<p className="font-sans text-sm text-text-secondary">
					{
						"// drop your code below and we'll rate it — brutally honest or full roast mode"
					}
				</p>
			</section>

			<HomeEditor />

			<HydrateClient>
				<Suspense fallback={<HomeStatsSkeleton />}>
					<HomeStats />
				</Suspense>
			</HydrateClient>

			<div className="h-8" />

			<section className="flex w-full max-w-240 flex-col gap-6">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<span className="font-bold text-emerald-500 text-sm">{"//"} </span>
						<span className="font-bold text-sm">shame_leaderboard</span>
					</div>
					<Link
						href="/leaderboard"
						className="border border-border-primary px-3 py-1.5 text-xs text-text-secondary transition-colors hover:text-text-primary"
					>
						$ view_all &gt;&gt;
					</Link>
				</div>
				<p className="font-sans text-[13px] text-text-tertiary">
					{"// the worst code on the internet, ranked by shame"}
				</p>

				<div className="overflow-hidden border border-border-primary">
					<Table>
						<TableHeader>
							<TableRow className="bg-bg-surface hover:bg-bg-surface">
								<TableHead className="w-12">#</TableHead>
								<TableHead className="w-16">score</TableHead>
								<TableHead>code</TableHead>
								<TableHead className="w-24 text-right">lang</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{leaderboardData.map((row) => (
								<TableRow key={row.rank}>
									<TableCell
										className={
											row.rank === 1 ? "text-amber-500" : "text-text-secondary"
										}
									>
										{row.rank}
									</TableCell>
									<TableCell className="font-bold text-red-500">
										{row.score}
									</TableCell>
									<TableCell>
										<div className="flex flex-col gap-0.5">
											{row.code.map((line) => (
												<span
													key={line}
													className={
														line.startsWith("//") || line.startsWith("--")
															? "text-[12px] text-[#8B8B8B]"
															: "text-[12px] text-text-primary"
													}
												>
													{line}
												</span>
											))}
										</div>
									</TableCell>
									<TableCell className="text-right text-text-secondary">
										{row.lang}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				<p className="text-center font-sans text-[12px] text-text-tertiary">
					showing top 3 of 2,847 ·{" "}
					<Link
						href="/leaderboard"
						className="transition-colors hover:text-text-primary"
					>
						view full leaderboard &gt;&gt;
					</Link>
				</p>
			</section>
		</main>
	);
}
