import type { HTMLAttributes } from "react";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@/lib/utils";

const badge = tv({
	slots: {
		root: "inline-flex items-center gap-2 font-mono font-normal",
		dot: "rounded-full",
	},
	variants: {
		variant: {
			critical: {
				root: "text-red-500",
				dot: "bg-red-500",
			},
			warning: {
				root: "text-amber-500",
				dot: "bg-amber-500",
			},
			good: {
				root: "text-emerald-500",
				dot: "bg-emerald-500",
			},
		},
		size: {
			sm: { root: "text-xs", dot: "size-2" },
			md: { root: "text-[13px]", dot: "size-2" },
		},
	},
	defaultVariants: {
		variant: "good",
		size: "sm",
	},
});

type BadgeVariants = VariantProps<typeof badge>;

export interface BadgeProps
	extends HTMLAttributes<HTMLSpanElement>,
		BadgeVariants {}

export function Badge({
	className,
	variant,
	size,
	children,
	...props
}: BadgeProps) {
	const styles = badge({ variant, size });
	return (
		<span className={cn(styles.root(), className)} {...props}>
			<span aria-hidden className={styles.dot()} />
			{children}
		</span>
	);
}

export { badge as badgeVariants };
