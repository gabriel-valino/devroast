import type { ButtonHTMLAttributes } from "react";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@/lib/utils";

const button = tv({
	base: "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 disabled:pointer-events-none disabled:opacity-50",
	variants: {
		variant: {
			primary: "bg-emerald-500 text-neutral-950 enabled:hover:bg-emerald-400",
			secondary:
				"border border-[#2A2A2A] bg-transparent text-neutral-50 enabled:hover:bg-neutral-900",
			link: "border border-[#2A2A2A] bg-transparent text-neutral-500 enabled:hover:text-neutral-300",
			danger: "bg-red-500 text-white enabled:hover:bg-red-400",
		},
		size: {
			sm: "px-3 py-1.5 text-xs",
			md: "px-4 py-2 text-xs",
			lg: "px-6 py-2.5 text-[13px] font-medium",
		},
	},
	defaultVariants: {
		variant: "primary",
		size: "lg",
	},
});

type ButtonVariants = VariantProps<typeof button>;

export interface ButtonProps
	extends ButtonHTMLAttributes<HTMLButtonElement>,
		ButtonVariants {}

export function Button({
	className,
	variant,
	size,
	type = "button",
	...props
}: ButtonProps) {
	return (
		<button
			type={type}
			className={cn(button({ variant, size }), className)}
			{...props}
		/>
	);
}

export { button as buttonVariants };
