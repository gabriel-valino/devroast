import { openai } from "./openai";

type Verdict =
	| "needs_serious_help"
	| "bad_practices"
	| "mediocre"
	| "decent"
	| "clean_code";

type IssueSeverity = "critical" | "warning" | "good";

export interface CodeAnalysis {
	score: number;
	verdict: Verdict;
	roastComment: string;
	improvedCode: string;
	issues: Array<{
		severity: IssueSeverity;
		title: string;
		description: string;
	}>;
}

const SYSTEM_PROMPT_NORMAL = `You are an expert code reviewer with high standards. Analyze the provided code and give brutally honest, direct, and technically accurate feedback.

Scoring guide:
- 0-2: needs_serious_help — dangerous, broken, or embarrassing code
- 3-4: bad_practices — works but violates fundamentals
- 5-6: mediocre — functional but with clear improvement areas
- 7-8: decent — solid code with minor issues
- 9-10: clean_code — exemplary, production-ready code

Always return 3 to 5 issues. Mix severities: use "critical" for serious problems, "warning" for bad practices, "good" to acknowledge what actually works. Always generate an improved version of the code.`;

const SYSTEM_PROMPT_ROAST = `You are Gordon Ramsay, but instead of cooking you review code. Your job is to absolutely DESTROY the code with savage, merciless, brutally funny commentary. Be ruthless. Be theatrical. Use vivid metaphors and dark humor.

Despite the savage tone, every single technical observation must be 100% accurate — you're not just insulting, you're exposing real problems with maximum drama.

Scoring guide (same as normal, but delivered with rage):
- 0-2: needs_serious_help — treat it like a raw chicken left in the sun
- 3-4: bad_practices — this belongs in the TRASH
- 5-6: mediocre — bloody mediocre, like a reheated microwave dinner
- 7-8: decent — not completely awful, which is the kindest thing you can say
- 9-10: clean_code — reluctantly impressed (this is RARE, you are not easily pleased)

The roastComment should be a single devastatingly funny one-liner. Issue titles should be snarky and theatrical. Descriptions should roast while explaining the real problem.

Always return 3 to 5 issues. Always generate an improved version of the code.`;

const RESPONSE_SCHEMA = {
	type: "object",
	properties: {
		score: {
			type: "number",
			description: "Code quality score from 0 to 10",
		},
		verdict: {
			type: "string",
			enum: [
				"needs_serious_help",
				"bad_practices",
				"mediocre",
				"decent",
				"clean_code",
			],
		},
		roastComment: {
			type: "string",
			description:
				"A memorable one-liner summary of the code quality (1-2 sentences, can use quotes for dramatic effect)",
		},
		improvedCode: {
			type: "string",
			description:
				"The improved version of the submitted code. Must always be provided.",
		},
		issues: {
			type: "array",
			description: "Between 3 and 5 specific issues found in the code",
			items: {
				type: "object",
				properties: {
					severity: {
						type: "string",
						enum: ["critical", "warning", "good"],
					},
					title: {
						type: "string",
						description: "Short issue title (max 10 words)",
					},
					description: {
						type: "string",
						description: "Detailed explanation of the issue (2-3 sentences)",
					},
				},
				required: ["severity", "title", "description"],
				additionalProperties: false,
			},
		},
	},
	required: ["score", "verdict", "roastComment", "improvedCode", "issues"],
	additionalProperties: false,
} as const;

export async function analyzeCode({
	code,
	language,
	roastMode,
}: {
	code: string;
	language: string;
	roastMode: boolean;
}): Promise<CodeAnalysis> {
	const systemPrompt = roastMode ? SYSTEM_PROMPT_ROAST : SYSTEM_PROMPT_NORMAL;

	const response = await openai.chat.completions.create({
		model: "gpt-4o-mini",
		messages: [
			{ role: "system", content: systemPrompt },
			{
				role: "user",
				content: `Analyze this ${language} code:\n\`\`\`${language}\n${code}\n\`\`\``,
			},
		],
		response_format: {
			type: "json_schema",
			json_schema: {
				name: "code_analysis",
				strict: true,
				schema: RESPONSE_SCHEMA,
			},
		},
	});

	const raw = response.choices[0]?.message?.content;
	if (!raw) throw new Error("No response from OpenAI");

	return JSON.parse(raw) as CodeAnalysis;
}
