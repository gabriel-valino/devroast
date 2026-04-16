import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export interface TableProps extends HTMLAttributes<HTMLTableElement> {}

export function Table({ className, ...props }: TableProps) {
	return (
		<table
			className={cn("w-full border-collapse font-mono text-[13px]", className)}
			{...props}
		/>
	);
}

export interface TableHeaderProps
	extends HTMLAttributes<HTMLTableSectionElement> {}

export function TableHeader({ className, ...props }: TableHeaderProps) {
	return (
		<thead
			className={cn("border-border-primary border-b", className)}
			{...props}
		/>
	);
}

export interface TableBodyProps
	extends HTMLAttributes<HTMLTableSectionElement> {}

export function TableBody({ className, ...props }: TableBodyProps) {
	return <tbody className={cn(className)} {...props} />;
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {}

export function TableRow({ className, ...props }: TableRowProps) {
	return (
		<tr
			className={cn(
				"border-border-primary border-b transition-colors hover:bg-bg-surface",
				className,
			)}
			{...props}
		/>
	);
}

export interface TableHeadProps
	extends ThHTMLAttributes<HTMLTableCellElement> {}

export function TableHead({ className, ...props }: TableHeadProps) {
	return (
		<th
			className={cn(
				"px-5 py-4 text-left font-normal text-[12px] text-text-tertiary uppercase tracking-wider",
				className,
			)}
			{...props}
		/>
	);
}

export interface TableCellProps
	extends TdHTMLAttributes<HTMLTableCellElement> {}

export function TableCell({ className, ...props }: TableCellProps) {
	return (
		<td className={cn("px-5 py-4 text-text-secondary", className)} {...props} />
	);
}
