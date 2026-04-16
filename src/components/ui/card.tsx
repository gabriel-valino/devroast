import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
	return (
		<div
			className={cn(
				"flex flex-col gap-3 border border-border-primary p-5",
				className,
			)}
			{...props}
		/>
	);
}

export type CardHeaderProps = HTMLAttributes<HTMLDivElement>;

export function CardHeader({ className, ...props }: CardHeaderProps) {
	return (
		<div className={cn("flex items-center gap-2", className)} {...props} />
	);
}

export type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;

export function CardTitle({ className, ...props }: CardTitleProps) {
	return (
		<h3
			className={cn(
				"font-mono font-normal text-[13px] text-text-primary leading-tight",
				className,
			)}
			{...props}
		/>
	);
}

export type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export function CardDescription({ className, ...props }: CardDescriptionProps) {
	return (
		<p
			className={cn(
				"font-mono text-[12px] text-text-secondary leading-[1.5]",
				className,
			)}
			{...props}
		/>
	);
}
