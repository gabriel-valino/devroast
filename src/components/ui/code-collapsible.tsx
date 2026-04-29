"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface CodeCollapsibleProps {
	children: ReactNode;
	lineCount: number;
}

const COLLAPSE_THRESHOLD = 3;

export function CodeCollapsible({ children, lineCount }: CodeCollapsibleProps) {
	const [expanded, setExpanded] = useState(false);
	const collapsible = lineCount > COLLAPSE_THRESHOLD;

	return (
		<div>
			<div
				className={cn(
					"relative",
					collapsible && !expanded && "max-h-[80px] overflow-hidden",
				)}
			>
				{children}
				{collapsible && !expanded && (
					<div className="pointer-events-none absolute right-0 bottom-0 left-0 h-12 bg-gradient-to-t from-bg-surface to-transparent" />
				)}
			</div>
			{collapsible && (
				<button
					type="button"
					onClick={() => setExpanded((v) => !v)}
					className="w-full border-border-primary border-t px-4 py-2 text-left font-mono text-[12px] text-text-tertiary transition-colors hover:text-text-secondary"
				>
					{expanded ? "$ collapse_code" : "$ expand_code"}
				</button>
			)}
		</div>
	);
}
