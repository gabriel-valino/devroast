import { avg, count } from "drizzle-orm"
import { roasts } from "@/db/schema"
import { baseProcedure, createTRPCRouter } from "@/trpc/init"

export const statsRouter = createTRPCRouter({
	overview: baseProcedure.query(async ({ ctx }) => {
		const [result] = await ctx.db
			.select({
				totalRoasts: count(),
				avgScore: avg(roasts.score),
			})
			.from(roasts)

		return {
			totalRoasts: result.totalRoasts,
			avgScore: result.avgScore !== null ? parseFloat(result.avgScore) : 0,
		}
	}),
})
