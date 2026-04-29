import Link from "next/link";
import { Suspense } from "react";
import { HomeEditor } from "@/components/home-editor";
import {
	HomeLeaderboard,
	HomeLeaderboardSkeleton,
} from "@/components/home-leaderboard";
import { HomeStats, HomeStatsSkeleton } from "@/components/home-stats";

export default function HomePage() {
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

			<Suspense fallback={<HomeStatsSkeleton />}>
				<HomeStats />
			</Suspense>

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

				<Suspense fallback={<HomeLeaderboardSkeleton />}>
					<HomeLeaderboard />
				</Suspense>
			</section>
		</main>
	);
}
