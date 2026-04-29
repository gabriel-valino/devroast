import { eq } from "drizzle-orm";
import { z } from "zod";
import { roastIssues, roasts } from "@/db/schema";
import { analyzeCode } from "@/lib/analyze-code";
import { baseProcedure, createTRPCRouter } from "@/trpc/init";

const SUPPORTED_LANGUAGES = [
	"javascript",
	"typescript",
	"python",
	"rust",
	"go",
	"java",
	"cpp",
	"sql",
	"html",
	"css",
	"php",
	"ruby",
	"shell",
	"json",
	"yaml",
] as const;

export const roastsRouter = createTRPCRouter({
	submit: baseProcedure
		.input(
			z.object({
				code: z.string().min(1).max(5000),
				language: z.enum(SUPPORTED_LANGUAGES),
				roastMode: z.boolean(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { code, language, roastMode } = input;
			const lineCount = code.split("\n").length;

			const analysis = await analyzeCode({ code, language, roastMode });

			const [roast] = await ctx.db
				.insert(roasts)
				.values({
					code,
					language,
					lineCount,
					roastMode,
					score: analysis.score,
					verdict: analysis.verdict,
					roastComment: analysis.roastComment,
					improvedCode: analysis.improvedCode,
				})
				.returning({ id: roasts.id });

			await ctx.db.insert(roastIssues).values(
				analysis.issues.map((issue, i) => ({
					roastId: roast.id,
					severity: issue.severity,
					title: issue.title,
					description: issue.description,
					order: i,
				})),
			);

			return { id: roast.id };
		}),

	getById: baseProcedure
		.input(z.object({ id: z.uuid() }))
		.query(async ({ ctx, input }) => {
			const roast = await ctx.db.query.roasts.findFirst({
				where: eq(roasts.id, input.id),
			});

			if (!roast) return null;

			const issues = await ctx.db
				.select()
				.from(roastIssues)
				.where(eq(roastIssues.roastId, input.id))
				.orderBy(roastIssues.order);

			return { ...roast, issues };
		}),
});
