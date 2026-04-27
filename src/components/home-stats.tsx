"use client"

import NumberFlow from "@number-flow/react"
import { useSuspenseQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { useTRPC } from "@/trpc/client"

export function HomeStats() {
	const trpc = useTRPC()
	const { data } = useSuspenseQuery(trpc.stats.overview.queryOptions())

	const [totalRoasts, setTotalRoasts] = useState(0)
	const [avgScore, setAvgScore] = useState(0)

	useEffect(() => {
		setTotalRoasts(data.totalRoasts)
		setAvgScore(data.avgScore)
	}, [data.totalRoasts, data.avgScore])

	return (
		<div className="flex items-center gap-6 font-sans text-[12px] text-text-tertiary">
			<span>
				<NumberFlow value={totalRoasts} /> codes roasted
			</span>
			<span>·</span>
			<span>
				avg score:{" "}
				<NumberFlow
					value={avgScore}
					format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
				/>
				/10
			</span>
		</div>
	)
}

export function HomeStatsSkeleton() {
	return (
		<div className="flex items-center gap-6 text-[12px] text-text-tertiary">
			<span className="inline-block h-3 w-32 animate-pulse rounded-sm bg-bg-surface" />
			<span>·</span>
			<span className="inline-block h-3 w-24 animate-pulse rounded-sm bg-bg-surface" />
		</div>
	)
}
