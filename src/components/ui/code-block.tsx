import "server-only";

import type { ReactNode } from "react";
import type { BundledLanguage } from "shiki";
import { codeToHtml } from "shiki";

import { cn } from "@/lib/utils";

export interface CodeBlockProps {
	code: string;
	lang: BundledLanguage;
	showLineNumbers?: boolean;
	className?: string;
	children?: ReactNode;
}

export async function CodeBlock({
	code,
	lang,
	showLineNumbers = true,
	className,
	children,
}: CodeBlockProps) {
	const html = await codeToHtml(code, {
		lang,
		theme: "vesper",
	});

	const lineCount = code.split("\n").length;

	return (
		<div
			className={cn(
				"overflow-hidden border border-border-primary bg-bg-input font-mono text-[13px]",
				className,
			)}
		>
			{children}
			<div className="flex">
				{showLineNumbers && (
					<div
						aria-hidden
						className="flex flex-col items-end gap-1.5 border-border-primary border-r bg-bg-surface px-2.5 py-3 text-text-tertiary"
					>
						{Array.from({ length: lineCount }, (_, i) => i + 1).map((n) => (
							<span key={n}>{n}</span>
						))}
					</div>
				)}
				<div
					className="flex-1 overflow-x-auto p-3 [&_pre]:bg-transparent! [&_pre]:leading-[1.5]"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: trusted shiki output
					dangerouslySetInnerHTML={{ __html: html }}
				/>
			</div>
		</div>
	);
}

export function CodeBlockHeader({
	className,
	children,
}: {
	className?: string;
	children?: ReactNode;
}) {
	return (
		<div
			className={cn(
				"flex h-10 items-center gap-3 border-border-primary border-b px-4",
				className,
			)}
		>
			<span className="flex items-center gap-1.5">
				<span aria-hidden className="size-2.5 rounded-full bg-red-500" />
				<span aria-hidden className="size-2.5 rounded-full bg-amber-500" />
				<span aria-hidden className="size-2.5 rounded-full bg-emerald-500" />
			</span>
			{children && (
				<span className="ml-auto text-[12px] text-text-tertiary">
					{children}
				</span>
			)}
		</div>
	);
}
