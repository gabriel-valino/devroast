import { cacheLife } from "next/cache";
import { HomeStatsClient } from "@/components/home-stats-client";
import { caller } from "@/trpc/server";

export async function HomeStats() {
	"use cache";
	cacheLife("hours");
	const { totalRoasts, avgScore } = await caller.stats.overview();

	return <HomeStatsClient totalRoasts={totalRoasts} avgScore={avgScore} />;
}

export function HomeStatsSkeleton() {
	return (
		<div className="flex items-center gap-6 text-[12px] text-text-tertiary">
			<span className="inline-block h-3 w-32 animate-pulse rounded-sm bg-bg-surface" />
			<span>·</span>
			<span className="inline-block h-3 w-24 animate-pulse rounded-sm bg-bg-surface" />
		</div>
	);
}
