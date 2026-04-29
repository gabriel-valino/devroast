import { asc, avg, count } from "drizzle-orm";
import { roasts } from "@/db/schema";
import { baseProcedure, createTRPCRouter } from "@/trpc/init";

export const statsRouter = createTRPCRouter({
	overview: baseProcedure.query(async ({ ctx }) => {
		const [result] = await ctx.db
			.select({
				totalRoasts: count(),
				avgScore: avg(roasts.score),
			})
			.from(roasts);

		return {
			totalRoasts: result.totalRoasts,
			avgScore: result.avgScore !== null ? parseFloat(result.avgScore) : 0,
		};
	}),

	shameLeaderboard: baseProcedure.query(async ({ ctx }) => {
		const [overview, entries] = await Promise.all([
			ctx.db.select({ totalRoasts: count() }).from(roasts),
			ctx.db
				.select({
					id: roasts.id,
					code: roasts.code,
					language: roasts.language,
					score: roasts.score,
				})
				.from(roasts)
				.orderBy(asc(roasts.score))
				.limit(3),
		]);

		return {
			entries: entries.map((e) => ({
				...e,
				score: Math.round(e.score * 10) / 10,
				lineCount: e.code.split("\n").length,
			})),
			totalRoasts: overview[0].totalRoasts,
		};
	}),

	fullLeaderboard: baseProcedure.query(async ({ ctx }) => {
		const entries = await ctx.db
			.select({
				id: roasts.id,
				code: roasts.code,
				language: roasts.language,
				score: roasts.score,
				verdict: roasts.verdict,
				lineCount: roasts.lineCount,
			})
			.from(roasts)
			.orderBy(asc(roasts.score))
			.limit(20);

		return entries.map((e) => ({
			...e,
			score: Math.round(e.score * 10) / 10,
		}));
	}),
});
