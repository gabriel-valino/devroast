"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/ui/code-editor";
import { LanguageSelector } from "@/components/ui/language-selector";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Toggle, ToggleLabel } from "@/components/ui/toggle";
import { detectLanguage, type SupportedLanguage } from "@/lib/detect-language";

const sampleCode = `function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price;
  }

  if (total > 100) {
    console.log("discount applied");
    total = total * 0.9;
  }

  // TODO: handle tax calculation
  // TODO: handle currency conversion

  return total;
}`;

const leaderboardData = [
	{
		rank: 1,
		score: 1.2,
		code: [
			'eval(prompt("enter code"))',
			"document.write(response)",
			"// trust the user lol",
		],
		lang: "javascript",
	},
	{
		rank: 2,
		score: 1.8,
		code: [
			"if (x == true) { return true; }",
			"else if (x == false) { return false; }",
			"else { return !false; }",
		],
		lang: "typescript",
	},
	{
		rank: 3,
		score: 2.1,
		code: ["SELECT * FROM users WHERE 1=1", "-- TODO: add authentication"],
		lang: "sql",
	},
];

export default function HomePage() {
	const [code, setCode] = useState(sampleCode);
	const [language, setLanguage] = useState<SupportedLanguage>("javascript");
	const [isAutoDetect, setIsAutoDetect] = useState(true);
	const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	function handleCodeChange(newCode: string) {
		setCode(newCode);
		if (isAutoDetect) {
			if (debounceRef.current) clearTimeout(debounceRef.current);
			debounceRef.current = setTimeout(() => {
				setLanguage(detectLanguage(newCode));
			}, 300);
		}
	}

	function handleLanguageChange(lang: SupportedLanguage) {
		setLanguage(lang);
		setIsAutoDetect(false);
	}

	function handleLanguageReset() {
		setIsAutoDetect(true);
		setLanguage(detectLanguage(code));
	}

	return (
		<main className="flex flex-col items-center gap-8 px-10 pb-20 pt-20">
			<section className="flex flex-col items-center gap-3">
				<h1 className="flex items-center gap-3 font-bold text-4xl">
					<span className="text-emerald-500">$</span>
					<span>paste your code. get roasted.</span>
				</h1>
				<p className="font-sans text-sm text-text-secondary">
					{
						"// drop your code below and we'll rate it — brutally honest or full roast mode"
					}
				</p>
			</section>

			<div className="w-full max-w-195 overflow-hidden border border-border-primary bg-bg-input">
				<div className="flex h-10 items-center justify-between border-border-primary border-b px-4">
					<div className="flex items-center gap-2">
						<span className="size-3 rounded-full bg-red-500" />
						<span className="size-3 rounded-full bg-amber-500" />
						<span className="size-3 rounded-full bg-emerald-500" />
					</div>
					<LanguageSelector
						value={language}
						isAuto={isAutoDetect}
						onChange={handleLanguageChange}
						onReset={handleLanguageReset}
					/>
				</div>
				<CodeEditor
					value={code}
					language={language}
					onChange={handleCodeChange}
				/>
			</div>

			<div className="flex w-full max-w-195 items-center justify-between">
				<div className="flex items-center gap-4">
					<Toggle defaultChecked>
						<ToggleLabel>roast mode</ToggleLabel>
					</Toggle>
					<span className="font-sans text-[12px] text-text-tertiary">
						{"// maximum sarcasm enabled"}
					</span>
				</div>
				<Button
					variant="primary"
					disabled={!code.trim()}
					className="disabled:cursor-not-allowed"
				>
					$ roast_my_code
				</Button>
			</div>

			<div className="flex items-center gap-6 text-[12px] text-text-tertiary">
				<span className="font-sans">2,847 codes roasted</span>
				<span>·</span>
				<span className="font-sans">avg score: 4.2/10</span>
			</div>

			<div className="h-8" />

			<section className="flex w-full max-w-240 flex-col gap-6">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<span className="font-bold text-emerald-500 text-sm">{"//"} </span>
						<span className="font-bold text-sm">shame_leaderboard</span>
					</div>
					<Link
						href="/leaderboard"
						className="border border-border-primary px-3 py-1.5 text-xs text-text-secondary transition-colors hover:text-text-primary"
					>
						$ view_all &gt;&gt;
					</Link>
				</div>
				<p className="font-sans text-[13px] text-text-tertiary">
					{"// the worst code on the internet, ranked by shame"}
				</p>

				<div className="overflow-hidden border border-border-primary">
					<Table>
						<TableHeader>
							<TableRow className="bg-bg-surface hover:bg-bg-surface">
								<TableHead className="w-12">#</TableHead>
								<TableHead className="w-16">score</TableHead>
								<TableHead>code</TableHead>
								<TableHead className="w-24 text-right">lang</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{leaderboardData.map((row) => (
								<TableRow key={row.rank}>
									<TableCell
										className={
											row.rank === 1 ? "text-amber-500" : "text-text-secondary"
										}
									>
										{row.rank}
									</TableCell>
									<TableCell className="font-bold text-red-500">
										{row.score}
									</TableCell>
									<TableCell>
										<div className="flex flex-col gap-0.5">
											{row.code.map((line) => (
												<span
													key={line}
													className={
														line.startsWith("//") || line.startsWith("--")
															? "text-[12px] text-[#8B8B8B]"
															: "text-[12px] text-text-primary"
													}
												>
													{line}
												</span>
											))}
										</div>
									</TableCell>
									<TableCell className="text-right text-text-secondary">
										{row.lang}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				<p className="text-center font-sans text-[12px] text-text-tertiary">
					showing top 3 of 2,847 ·{" "}
					<Link
						href="/leaderboard"
						className="transition-colors hover:text-text-primary"
					>
						view full leaderboard &gt;&gt;
					</Link>
				</p>
			</section>
		</main>
	);
}
