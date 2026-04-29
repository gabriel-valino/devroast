import { createTRPCRouter } from "@/trpc/init";
import { roastsRouter } from "./roasts";
import { statsRouter } from "./stats";

export const appRouter = createTRPCRouter({
	stats: statsRouter,
	roasts: roastsRouter,
});

export type AppRouter = typeof appRouter;
