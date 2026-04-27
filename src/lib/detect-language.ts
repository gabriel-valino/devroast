export type SupportedLanguage =
	| "javascript"
	| "typescript"
	| "python"
	| "rust"
	| "go"
	| "java"
	| "cpp"
	| "sql"
	| "html"
	| "css"
	| "php"
	| "ruby"
	| "shell"
	| "json"
	| "yaml";

interface LangPattern {
	lang: SupportedLanguage;
	patterns: RegExp[];
	threshold: number;
}

const LANG_PATTERNS: LangPattern[] = [
	{
		lang: "typescript",
		patterns: [
			/:\s*(string|number|boolean|void|any|unknown|never|object)\b/,
			/\binterface\s+\w+/,
			/\btype\s+\w+\s*=/,
			/\bas\s+const\b/,
			/<[A-Z]\w*>/,
			/=>\s*void\b/,
			/\benum\s+\w+/,
			/\bReadonly</,
			/:\s*\w+\[\]/,
		],
		threshold: 1,
	},
	{
		lang: "python",
		patterns: [
			/\bdef\s+\w+\s*\(/,
			/\bimport\s+\w+/,
			/\bfrom\s+\w+\s+import\b/,
			/\bprint\s*\(/,
			/\binput\s*\(/,
			/\bf["']/,
			/\belif\b/,
			/__name__/,
			/^\s+.+:\s*$/m,
			/\bself\./,
			/\bNone\b/,
			/\bTrue\b|\bFalse\b/,
		],
		threshold: 1,
	},
	{
		lang: "rust",
		patterns: [
			/\bfn\s+\w+/,
			/\blet\s+mut\b/,
			/\bimpl\s+\w+/,
			/\bpub\s+fn\b/,
			/\buse\s+std::/,
			/::<\w+>/,
			/\bOption</,
			/\bResult</,
			/\bunwrap\(\)/,
			/=>\s*\{/,
		],
		threshold: 2,
	},
	{
		lang: "go",
		patterns: [
			/\bfunc\s+\w+/,
			/\bpackage\s+\w+/,
			/\bimport\s+"/,
			/:=/,
			/\bfmt\./,
			/\bgoroutine\b/,
			/\bchan\b/,
			/\bdefer\b/,
			/\bmake\(/,
		],
		threshold: 2,
	},
	{
		lang: "java",
		patterns: [
			/\bpublic\s+class\b/,
			/\bprivate\s+\w+\s+\w+/,
			/\bvoid\s+\w+\s*\(/,
			/\bSystem\.out\b/,
			/@Override\b/,
			/\bnew\s+\w+\s*\(/,
			/\bimport\s+java\./,
			/\bextends\b|\bimplements\b/,
		],
		threshold: 2,
	},
	{
		lang: "cpp",
		patterns: [
			/#include\s*[<"]/,
			/\bint\s+main\s*\(/,
			/\bstd::/,
			/->/,
			/::\w+/,
			/\bcout\b|\bcin\b/,
			/\bnullptr\b/,
			/\bauto\s+\w+\s*=/,
		],
		threshold: 2,
	},
	{
		lang: "sql",
		patterns: [
			/\bSELECT\b/i,
			/\bFROM\b/i,
			/\bWHERE\b/i,
			/\bINSERT\s+INTO\b/i,
			/\bCREATE\s+TABLE\b/i,
			/\bUPDATE\b/i,
			/\bDELETE\b/i,
			/\bJOIN\b/i,
		],
		threshold: 2,
	},
	{
		lang: "html",
		patterns: [
			/<!DOCTYPE\s+html/i,
			/<html[\s>]/i,
			/<div[\s>]/i,
			/<body[\s>]/i,
			/<\/\w+>/,
			/<\w+\s+\w+="/,
		],
		threshold: 2,
	},
	{
		lang: "css",
		patterns: [
			/\{[\s\S]*?:[\s\S]*?\}/,
			/\bmargin\s*:/,
			/\bpadding\s*:/,
			/@media\b/,
			/\.[a-zA-Z][\w-]*\s*\{/,
			/#[a-zA-Z][\w-]*\s*\{/,
			/:\s*(hover|focus|active|before|after)\b/,
		],
		threshold: 2,
	},
	{
		lang: "php",
		patterns: [
			/<\?php\b/,
			/\becho\s+/,
			/\$\w+/,
			/\bfunction\s+\w+\s*\(/,
			/\barray\s*\(/,
			/\bnew\s+\w+\s*\(/,
		],
		threshold: 2,
	},
	{
		lang: "ruby",
		patterns: [
			/\bdef\s+\w+/,
			/\bend\b/,
			/\bputs\s+/,
			/\.each\s+do/,
			/\brequire\s+['"]/,
			/\battr_\w+\b/,
			/\bclass\s+\w+\s*(<\s*\w+)?$/m,
		],
		threshold: 2,
	},
	{
		lang: "shell",
		patterns: [
			/^#!\/bin\/(ba)?sh/,
			/\becho\s+/,
			/\bexport\s+\w+=/,
			/\$\w+/,
			/\bif\s+\[/,
			/\bfi\b/,
			/\bgrep\b|\bsed\b|\bawk\b/,
		],
		threshold: 2,
	},
	{
		lang: "yaml",
		patterns: [/^---/m, /^\w[\w\s]*:/m, /^-\s+\w+/m, /^\s{2}\w+:/m],
		threshold: 2,
	},
];

function isValidJSON(code: string): boolean {
	const trimmed = code.trim();
	if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return false;
	try {
		JSON.parse(trimmed);
		return true;
	} catch {
		return false;
	}
}

export function detectLanguage(code: string): SupportedLanguage {
	if (!code.trim()) return "javascript";

	if (isValidJSON(code)) return "json";

	for (const { lang, patterns, threshold } of LANG_PATTERNS) {
		const matches = patterns.filter((p) => p.test(code)).length;
		if (matches >= threshold) return lang;
	}

	return "javascript";
}
