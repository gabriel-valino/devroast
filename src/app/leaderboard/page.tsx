import type { Metadata } from "next";
import { Suspense } from "react";
import {
	LeaderboardList,
	LeaderboardListSkeleton,
	LeaderboardStats,
	LeaderboardStatsSkeleton,
} from "@/components/leaderboard-list";

export const metadata: Metadata = {
	title: "shame_leaderboard | devroast",
	description:
		"The most roasted code on the internet, ranked by shame. See the worst code submissions and their brutal scores.",
};

export default function LeaderboardPage() {
	return (
		<main className="flex flex-col items-center gap-10 px-10 pb-20 pt-14">
			<section className="flex w-full max-w-240 flex-col gap-4">
				<h1 className="flex items-center gap-3 font-bold text-3xl">
					<span className="text-emerald-500">&gt;</span>
					<span>shame_leaderboard</span>
				</h1>
				<p className="text-[14px] text-text-secondary">
					{"// the most roasted code on the internet"}
				</p>
				<Suspense fallback={<LeaderboardStatsSkeleton />}>
					<LeaderboardStats />
				</Suspense>
			</section>

			<section className="w-full max-w-240">
				<Suspense fallback={<LeaderboardListSkeleton />}>
					<LeaderboardList />
				</Suspense>
			</section>
		</main>
	);
}
