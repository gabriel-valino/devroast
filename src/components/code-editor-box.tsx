"use client";

import { CodeEditor } from "@/components/ui/code-editor";
import { LanguageSelector } from "@/components/ui/language-selector";
import type { SupportedLanguage } from "@/lib/detect-language";

interface CodeEditorBoxProps {
	value: string;
	language: SupportedLanguage;
	isAuto: boolean;
	onChange: (value: string) => void;
	onLanguageChange: (lang: SupportedLanguage) => void;
	onLanguageReset: () => void;
}

export function CodeEditorBox({
	value,
	language,
	isAuto,
	onChange,
	onLanguageChange,
	onLanguageReset,
}: CodeEditorBoxProps) {
	return (
		<div className="w-full max-w-195 overflow-hidden border border-border-primary bg-bg-input">
			<div className="flex h-10 items-center justify-between border-border-primary border-b px-4">
				<div className="flex items-center gap-2">
					<span className="size-3 rounded-full bg-red-500" />
					<span className="size-3 rounded-full bg-amber-500" />
					<span className="size-3 rounded-full bg-emerald-500" />
				</div>
				<LanguageSelector
					value={language}
					isAuto={isAuto}
					onChange={onLanguageChange}
					onReset={onLanguageReset}
				/>
			</div>
			<CodeEditor value={value} language={language} onChange={onChange} />
		</div>
	);
}
