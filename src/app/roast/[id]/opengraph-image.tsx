import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "takumi-js/response";
import { caller } from "@/trpc/server";

export const runtime = "nodejs";
export const revalidate = false;
export const alt = "devroast score card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type Verdict =
	| "needs_serious_help"
	| "bad_practices"
	| "mediocre"
	| "decent"
	| "clean_code";

const VERDICT_COLOR: Record<Verdict, string> = {
	needs_serious_help: "#EF4444",
	bad_practices: "#F59E0B",
	mediocre: "#F59E0B",
	decent: "#10B981",
	clean_code: "#10B981",
};

type FontEntry = {
	name: string;
	data: ArrayBuffer;
	weight: number;
	style: string;
};

let fontsCache: FontEntry[] | null = null;

async function getFonts(): Promise<FontEntry[]> {
	if (fontsCache) return fontsCache;
	const dir = join(process.cwd(), "public/fonts");
	const [jbm400, jbm500, jbm700, jbm800, ibm400] = await Promise.all([
		readFile(join(dir, "jetbrains-mono-400.woff2")),
		readFile(join(dir, "jetbrains-mono-500.woff2")),
		readFile(join(dir, "jetbrains-mono-700.woff2")),
		readFile(join(dir, "jetbrains-mono-800.woff2")),
		readFile(join(dir, "ibm-plex-mono-400.woff2")),
	]);
	const toAB = (b: Buffer) =>
		b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
	fontsCache = [
		{ name: "JetBrains Mono", data: toAB(jbm400), weight: 400, style: "normal" },
		{ name: "JetBrains Mono", data: toAB(jbm500), weight: 500, style: "normal" },
		{ name: "JetBrains Mono", data: toAB(jbm700), weight: 700, style: "normal" },
		{ name: "JetBrains Mono", data: toAB(jbm800), weight: 800, style: "normal" },
		{ name: "IBM Plex Mono", data: toAB(ibm400), weight: 400, style: "normal" },
	];
	return fontsCache;
}

export default async function Image({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const roast = await caller.roasts.getById({ id });
	if (!roast) return new Response("Not found", { status: 404 });

	const fonts = await getFonts();
	const verdictColor = VERDICT_COLOR[roast.verdict as Verdict] ?? "#10B981";
	const raw = roast.score.toFixed(1);
	const scoreDisplay = raw.endsWith(".0") ? raw.slice(0, -2) : raw;
	const quote =
		roast.roastComment.length > 180
			? `${roast.roastComment.slice(0, 177)}...`
			: roast.roastComment;

	return new ImageResponse(
		<div
			style={{
				width: "100%",
				height: "100%",
				backgroundColor: "#0A0A0A",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				padding: "64px",
				gap: "28px",
				boxSizing: "border-box",
			}}
		>
			{/* Logo */}
			<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
				<span
					style={{
						color: "#10B981",
						fontSize: 24,
						fontFamily: "JetBrains Mono",
						fontWeight: 700,
					}}
				>
					{">"}
				</span>
				<span
					style={{
						color: "#FAFAFA",
						fontSize: 20,
						fontFamily: "JetBrains Mono",
						fontWeight: 500,
					}}
				>
					devroast
				</span>
			</div>

			{/* Score */}
			<div style={{ display: "flex", alignItems: "flex-end", gap: "4px" }}>
				<span
					style={{
						color: "#F59E0B",
						fontSize: 160,
						fontFamily: "JetBrains Mono",
						fontWeight: 800,
						lineHeight: 1,
					}}
				>
					{scoreDisplay}
				</span>
				<span
					style={{
						color: "#4B5563",
						fontSize: 56,
						fontFamily: "JetBrains Mono",
						fontWeight: 400,
						lineHeight: 1,
						paddingBottom: 8,
					}}
				>
					/10
				</span>
			</div>

			{/* Verdict */}
			<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
				<div
					style={{
						width: 12,
						height: 12,
						borderRadius: "50%",
						backgroundColor: verdictColor,
						flexShrink: 0,
					}}
				/>
				<span
					style={{
						color: verdictColor,
						fontSize: 20,
						fontFamily: "JetBrains Mono",
						fontWeight: 400,
					}}
				>
					{roast.verdict}
				</span>
			</div>

			{/* Lang info */}
			<span
				style={{
					color: "#4B5563",
					fontSize: 16,
					fontFamily: "JetBrains Mono",
					fontWeight: 400,
				}}
			>
				{`lang: ${roast.language} · ${roast.lineCount} lines`}
			</span>

			{/* Roast quote */}
			<div
				style={{
					color: "#FAFAFA",
					fontSize: 22,
					fontFamily: "IBM Plex Mono",
					fontWeight: 400,
					lineHeight: 1.5,
					textAlign: "center",
					width: "100%",
				}}
			>
				{`"${quote}"`}
			</div>
		</div>,
		{ width: 1200, height: 630, fonts },
	);
}
