"use client";

import { Switch } from "@base-ui-components/react/switch";
import type { HTMLAttributes, ReactNode } from "react";
import { useId } from "react";

import { cn } from "@/lib/utils";

export interface ToggleProps extends Switch.Root.Props {
	children?: ReactNode;
}

export function Toggle({ className, children, id, ...props }: ToggleProps) {
	const generatedId = useId();
	const switchId = id ?? generatedId;

	const root = (
		<Switch.Root
			id={switchId}
			className={cn(
				"peer relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.75 transition-colors",
				"bg-border-primary data-[checked]:bg-emerald-500",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60",
				"data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
				className,
			)}
			{...props}
		>
			<Switch.Thumb
				className={cn(
					"size-4 rounded-full transition-transform",
					"bg-[#6B7280] data-[checked]:translate-x-[18px] data-[checked]:bg-[#0A0A0A]",
				)}
			/>
		</Switch.Root>
	);

	if (!children) return root;

	return (
		<label
			htmlFor={switchId}
			className="inline-flex cursor-pointer items-center gap-3 font-mono text-xs"
		>
			{root}
			{children}
		</label>
	);
}

export function ToggleLabel({
	className,
	...props
}: HTMLAttributes<HTMLSpanElement>) {
	return (
		<span
			className={cn(
				"text-text-secondary peer-data-checked:text-emerald-500",
				className,
			)}
			{...props}
		/>
	);
}
