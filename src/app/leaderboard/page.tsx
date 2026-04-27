import type { Metadata } from "next";
import type { BundledLanguage } from "shiki";

import { CodeBlock } from "@/components/ui/code-block";

export const metadata: Metadata = {
	title: "shame_leaderboard | devroast",
	description:
		"The most roasted code on the internet, ranked by shame. See the worst code submissions and their brutal scores.",
};

interface LeaderboardEntry {
	rank: number;
	score: number;
	language: BundledLanguage;
	lineCount: number;
	code: string;
}

const entries: LeaderboardEntry[] = [
	{
		rank: 1,
		score: 1.2,
		language: "javascript",
		lineCount: 3,
		code: `eval(prompt("enter code"))
document.write(response)
// trust the user lol`,
	},
	{
		rank: 2,
		score: 1.8,
		language: "typescript",
		lineCount: 3,
		code: `if (x == true) { return true; }
else if (x == false) { return false; }
else { return !false; }`,
	},
	{
		rank: 3,
		score: 2.1,
		language: "sql",
		lineCount: 2,
		code: `SELECT * FROM users WHERE 1=1
-- TODO: add authentication`,
	},
	{
		rank: 4,
		score: 2.3,
		language: "java",
		lineCount: 3,
		code: `catch (e) {
  // ignore
}`,
	},
	{
		rank: 5,
		score: 2.6,
		language: "javascript",
		lineCount: 3,
		code: `const eDate = (ms) =>
  new Date(Date.now() - ms)
while (new Date() < eDate()) {}`,
	},
];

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
				<div className="flex items-center gap-2 font-sans text-[12px] text-text-tertiary">
					<span>2,847 submissions</span>
					<span>·</span>
					<span>avg score: 4.2/10</span>
				</div>
			</section>

			<section className="flex w-full max-w-240 flex-col gap-5">
				{entries.map((entry) => (
					<div
						key={entry.rank}
						className="overflow-hidden border border-border-primary"
					>
						<div className="flex h-12 items-center justify-between border-border-primary border-b px-5">
							<div className="flex items-center gap-4">
								<div className="flex items-center gap-1.5">
									<span className="text-[13px] text-text-tertiary">#</span>
									<span className="font-bold text-[13px] text-amber-500">
										{entry.rank}
									</span>
								</div>
								<div className="flex items-center gap-1.5">
									<span className="text-[12px] text-text-tertiary">score:</span>
									<span className="font-bold text-[13px] text-red-500">
										{entry.score}
									</span>
								</div>
							</div>
							<div className="flex items-center gap-3">
								<span className="text-[12px] text-text-secondary">
									{entry.language}
								</span>
								<span className="text-[12px] text-text-tertiary">
									{entry.lineCount} lines
								</span>
							</div>
						</div>
						<CodeBlock code={entry.code} lang={entry.language} />
					</div>
				))}
			</section>
		</main>
	);
}
