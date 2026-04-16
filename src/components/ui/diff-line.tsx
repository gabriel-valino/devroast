import type { HTMLAttributes } from "react";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@/lib/utils";

const diffLine = tv({
	slots: {
		root: "flex items-center gap-2 px-4 py-2 font-mono text-[13px]",
		prefix: "w-3 select-none",
	},
	variants: {
		variant: {
			added: {
				root: "bg-[#0A1A0F] text-text-primary",
				prefix: "text-emerald-500",
			},
			removed: {
				root: "bg-[#1A0A0A] text-text-secondary",
				prefix: "text-red-500",
			},
			context: {
				root: "text-text-secondary",
				prefix: "text-text-tertiary",
			},
		},
	},
	defaultVariants: {
		variant: "context",
	},
});

const PREFIX: Record<"added" | "removed" | "context", string> = {
	added: "+",
	removed: "-",
	context: " ",
};

type DiffLineVariants = VariantProps<typeof diffLine>;

export interface DiffLineProps
	extends HTMLAttributes<HTMLDivElement>,
		DiffLineVariants {}

export function DiffLine({
	className,
	variant = "context",
	children,
	...props
}: DiffLineProps) {
	const styles = diffLine({ variant });
	const resolved = variant ?? "context";
	return (
		<div className={cn(styles.root(), className)} {...props}>
			<span aria-hidden className={styles.prefix()}>
				{PREFIX[resolved]}
			</span>
			<span className="whitespace-pre">{children}</span>
		</div>
	);
}

export { diffLine as diffLineVariants };
