import { cpp } from "@codemirror/lang-cpp";
import { css } from "@codemirror/lang-css";
import { go } from "@codemirror/lang-go";
import { html } from "@codemirror/lang-html";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { php } from "@codemirror/lang-php";
import { python } from "@codemirror/lang-python";
import { rust } from "@codemirror/lang-rust";
import { sql } from "@codemirror/lang-sql";
import type { LanguageSupport } from "@codemirror/language";
import { StreamLanguage } from "@codemirror/language";
import { ruby } from "@codemirror/legacy-modes/mode/ruby";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import { yaml } from "@codemirror/legacy-modes/mode/yaml";

import type { SupportedLanguage } from "./detect-language";

export function getLanguageExtension(lang: SupportedLanguage): LanguageSupport {
	switch (lang) {
		case "javascript":
			return javascript();
		case "typescript":
			return javascript({ typescript: true });
		case "python":
			return python();
		case "rust":
			return rust();
		case "go":
			return go();
		case "java":
			return java();
		case "cpp":
			return cpp();
		case "sql":
			return sql();
		case "html":
			return html();
		case "css":
			return css();
		case "php":
			return php();
		case "ruby":
			return StreamLanguage.define(ruby) as unknown as LanguageSupport;
		case "shell":
			return StreamLanguage.define(shell) as unknown as LanguageSupport;
		case "json":
			return javascript();
		case "yaml":
			return StreamLanguage.define(yaml) as unknown as LanguageSupport;
		default:
			return javascript();
	}
}
