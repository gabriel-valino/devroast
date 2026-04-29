import { createTRPCRouter } from "@/trpc/init";
import { statsRouter } from "./stats";

export const appRouter = createTRPCRouter({
	stats: statsRouter,
});

export type AppRouter = typeof appRouter;
