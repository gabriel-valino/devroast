"use client";

import { Select } from "@base-ui-components/react/select";
import type { SupportedLanguage } from "@/lib/detect-language";
import { cn } from "@/lib/utils";

const LANGUAGES: { value: SupportedLanguage; label: string }[] = [
	{ value: "javascript", label: "javascript" },
	{ value: "typescript", label: "typescript" },
	{ value: "python", label: "python" },
	{ value: "rust", label: "rust" },
	{ value: "go", label: "go" },
	{ value: "java", label: "java" },
	{ value: "cpp", label: "c++" },
	{ value: "sql", label: "sql" },
	{ value: "html", label: "html" },
	{ value: "css", label: "css" },
	{ value: "php", label: "php" },
	{ value: "ruby", label: "ruby" },
	{ value: "shell", label: "shell" },
	{ value: "json", label: "json" },
	{ value: "yaml", label: "yaml" },
];

const AUTO_VALUE = "auto-detect";

const LANG_LABELS: Record<string, string> = Object.fromEntries(
	LANGUAGES.map((l) => [l.value, l.label]),
);

export interface LanguageSelectorProps {
	value: SupportedLanguage;
	isAuto: boolean;
	onChange: (lang: SupportedLanguage) => void;
	onReset?: () => void;
}

export function LanguageSelector({
	value,
	isAuto,
	onChange,
	onReset,
}: LanguageSelectorProps) {
	function handleValueChange(newValue: string | null) {
		if (!newValue) return;
		if (newValue === AUTO_VALUE) {
			onReset?.();
		} else {
			onChange(newValue as SupportedLanguage);
		}
	}

	return (
		<Select.Root
			value={value}
			items={LANG_LABELS}
			onValueChange={handleValueChange}
			modal={false}
		>
			<Select.Trigger
				aria-label="Select language"
				className={cn(
					"inline-flex cursor-pointer items-center gap-1.5 bg-transparent text-[12px] text-text-tertiary",
					"hover:text-text-secondary",
					"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60",
					"disabled:pointer-events-none disabled:opacity-50",
					"transition-colors",
				)}
			>
				{isAuto && <span className="text-emerald-500">auto</span>}
				{isAuto && <span className="text-text-tertiary/50">·</span>}
				<Select.Value />
			</Select.Trigger>

			<Select.Portal>
				<Select.Positioner sideOffset={8} align="end" className="z-50">
					<Select.Popup
						className={cn(
							"min-w-36 border border-border-primary bg-bg-elevated py-1",
							"origin-top-right data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
							"data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
							"transition-[transform,opacity] duration-100",
						)}
					>
						<Select.List>
							<Select.Item
								value={AUTO_VALUE}
								className={cn(
									"flex cursor-pointer items-center gap-2 px-3 py-1.5 text-[12px]",
									"text-emerald-500 data-[highlighted]:bg-bg-surface",
									"outline-none transition-colors",
								)}
							>
								<Select.ItemText>auto-detect</Select.ItemText>
							</Select.Item>

							<div className="my-1 border-border-primary border-t" />

							{LANGUAGES.map((lang) => (
								<Select.Item
									key={lang.value}
									value={lang.value}
									className={cn(
										"flex cursor-pointer items-center justify-between px-3 py-1.5 text-[12px]",
										"text-text-secondary data-[highlighted]:bg-bg-surface data-[highlighted]:text-text-primary",
										"outline-none transition-colors",
									)}
								>
									<Select.ItemText>{lang.label}</Select.ItemText>
									<Select.ItemIndicator className="text-emerald-500">
										·
									</Select.ItemIndicator>
								</Select.Item>
							))}
						</Select.List>
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	);
}
