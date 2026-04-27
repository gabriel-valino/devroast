"use client";

import { javascript } from "@codemirror/lang-javascript";
import { tags as t } from "@lezer/highlight";
import { createTheme } from "@uiw/codemirror-themes";
import CodeMirror from "@uiw/react-codemirror";
import { useMemo } from "react";

import { getLanguageExtension } from "@/lib/codemirror-languages";
import type { SupportedLanguage } from "@/lib/detect-language";

const vesperTheme = createTheme({
	theme: "dark",
	settings: {
		background: "#111111",
		foreground: "#ffffff",
		caret: "#ffffff",
		selection: "#ffffff15",
		selectionMatch: "#ffffff10",
		lineHighlight: "#ffffff08",
		gutterBackground: "#0f0f0f",
		gutterForeground: "#4b5563",
		gutterBorder: "#2a2a2a",
		fontFamily:
			"var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
	},
	styles: [
		{ tag: t.comment, color: "#4b5563" },
		{ tag: t.lineComment, color: "#4b5563" },
		{ tag: t.blockComment, color: "#4b5563" },
		{ tag: t.keyword, color: "#a0a0a0" },
		{ tag: t.controlKeyword, color: "#a0a0a0" },
		{ tag: t.operatorKeyword, color: "#a0a0a0" },
		{ tag: t.definitionKeyword, color: "#a0a0a0" },
		{ tag: t.string, color: "#99ffe4" },
		{ tag: t.number, color: "#ffc799" },
		{ tag: t.bool, color: "#ffc799" },
		{ tag: t.function(t.variableName), color: "#ffc799" },
		{ tag: t.function(t.propertyName), color: "#ffc799" },
		{ tag: t.variableName, color: "#ffffff" },
		{ tag: t.propertyName, color: "#a0a0a0" },
		{ tag: t.operator, color: "#a0a0a0" },
		{ tag: t.punctuation, color: "#a0a0a0" },
		{ tag: t.bracket, color: "#a0a0a0" },
		{ tag: t.typeName, color: "#ffc799" },
		{ tag: t.definition(t.variableName), color: "#ffc799" },
	],
});

interface CodeEditorProps {
	value: string;
	language: SupportedLanguage;
	onChange?: (value: string) => void;
}

export function CodeEditor({ value, language, onChange }: CodeEditorProps) {
	const extensions = useMemo(
		() => [getLanguageExtension(language)],
		[language],
	);

	return (
		<CodeMirror
			value={value}
			onChange={onChange}
			theme={vesperTheme}
			extensions={extensions}
			basicSetup={{
				lineNumbers: true,
				foldGutter: false,
				dropCursor: true,
				allowMultipleSelections: false,
				indentOnInput: true,
				bracketMatching: true,
				closeBrackets: true,
				autocompletion: false,
				highlightActiveLineGutter: false,
				highlightActiveLine: false,
				tabSize: 2,
			}}
			height="320px"
			className="code-editor-root"
			style={{ fontSize: "12px" }}
		/>
	);
}
