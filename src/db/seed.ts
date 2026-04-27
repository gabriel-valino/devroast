import { faker } from "@faker-js/faker";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { roastIssues, roasts } from "./schema";

const LANGUAGES = [
	"javascript",
	"typescript",
	"python",
	"rust",
	"go",
	"java",
	"cpp",
	"sql",
	"html",
	"css",
	"php",
	"ruby",
	"shell",
	"json",
	"yaml",
] as const;

const VERDICTS = [
	"needs_serious_help",
	"bad_practices",
	"mediocre",
	"decent",
	"clean_code",
] as const;

const SEVERITIES = ["critical", "warning", "good"] as const;

const CODE_SNIPPETS: Record<string, string[]> = {
	javascript: [
		`function sum(a, b) {\n  return a + b;\n}`,
		`var x = 1;\nvar y = 2;\nconsole.log(x + y);`,
		`const fetchData = async () => {\n  const res = await fetch("/api");\n  const data = await res.json();\n  return data;\n};`,
		`document.getElementById("btn").addEventListener("click", function() {\n  alert("clicked!");\n});`,
	],
	typescript: [
		`interface User {\n  id: number;\n  name: string;\n  email: string;\n}\n\nfunction greet(user: User): string {\n  return \`Hello, \${user.name}!\`;\n}`,
		`type Result<T> = { ok: true; data: T } | { ok: false; error: string };\n\nfunction parse(input: string): Result<number> {\n  const n = Number(input);\n  return isNaN(n) ? { ok: false, error: "NaN" } : { ok: true, data: n };\n}`,
		`const cache = new Map<string, unknown>();\n\nexport function memoize<T>(key: string, fn: () => T): T {\n  if (cache.has(key)) return cache.get(key) as T;\n  const val = fn();\n  cache.set(key, val);\n  return val;\n}`,
	],
	python: [
		`def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)`,
		`class Calculator:\n    def __init__(self):\n        self.result = 0\n\n    def add(self, x):\n        self.result += x\n        return self`,
		`import os\n\ndef read_config(path):\n    with open(path) as f:\n        return dict(line.strip().split("=") for line in f if "=" in line)`,
	],
	rust: [
		`fn main() {\n    let nums = vec![1, 2, 3, 4, 5];\n    let sum: i32 = nums.iter().sum();\n    println!("Sum: {}", sum);\n}`,
		`pub fn is_palindrome(s: &str) -> bool {\n    let bytes = s.as_bytes();\n    let len = bytes.len();\n    for i in 0..len / 2 {\n        if bytes[i] != bytes[len - 1 - i] {\n            return false;\n        }\n    }\n    true\n}`,
	],
	go: [
		`package main\n\nimport "fmt"\n\nfunc main() {\n\tfor i := 0; i < 10; i++ {\n\t\tfmt.Println(i)\n\t}\n}`,
		`func reverse(s string) string {\n\trunes := []rune(s)\n\tfor i, j := 0, len(runes)-1; i < j; i, j = i+1, j-1 {\n\t\trunes[i], runes[j] = runes[j], runes[i]\n\t}\n\treturn string(runes)\n}`,
	],
	java: [
		`public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}`,
		`public class Factorial {\n    public static long factorial(int n) {\n        if (n <= 1) return 1;\n        return n * factorial(n - 1);\n    }\n}`,
	],
	cpp: [
		`#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v = {1, 2, 3};\n    for (auto& x : v) std::cout << x << " ";\n    return 0;\n}`,
	],
	sql: [
		`SELECT u.name, COUNT(o.id) AS order_count\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nGROUP BY u.name\nORDER BY order_count DESC;`,
	],
	html: [
		`<!DOCTYPE html>\n<html>\n<head><title>Page</title></head>\n<body>\n  <h1>Hello</h1>\n  <p>World</p>\n</body>\n</html>`,
	],
	css: [
		`.container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 100vh;\n  background: #0a0a0a;\n}`,
	],
	php: [
		`<?php\nfunction greet($name) {\n    return "Hello, " . htmlspecialchars($name) . "!";\n}\necho greet("World");\n?>`,
	],
	ruby: [
		`class Dog\n  attr_reader :name\n\n  def initialize(name)\n    @name = name\n  end\n\n  def bark\n    puts "Woof!"\n  end\nend`,
	],
	shell: [
		`#!/bin/bash\nfor f in *.txt; do\n  echo "Processing $f"\n  wc -l "$f"\ndone`,
	],
	json: [
		`{\n  "name": "devroast",\n  "version": "1.0.0",\n  "private": true\n}`,
	],
	yaml: [`name: devroast\nversion: 1.0.0\nservices:\n  web:\n    port: 3000`],
};

const ROAST_COMMENTS = [
	"This code looks like it was written during a power outage... with boxing gloves on.",
	"I've seen better code in a CAPTCHA.",
	"Did you write this with your eyes closed or is this your best work?",
	"This code is the programming equivalent of a participation trophy.",
	"Somewhere, a senior developer just felt a disturbance in the force.",
	"This code doesn't just have bugs — it IS the bug.",
	"If spaghetti code had a profile picture, this would be it.",
	"I'm not saying it's bad, but my linter just filed a restraining order.",
	"Clean code called. It said don't ever contact it again.",
	"The only design pattern here is 'chaos'.",
	"This code runs on hopes and prayers.",
	"It works? That's genuinely surprising.",
	"Not terrible. Like a 3-star Yelp review — edible but forgettable.",
	"Solid fundamentals. Just needs a bit of polish.",
	"Actually pretty clean. Someone's been reading the docs.",
	"Impressively clean. You clearly know what you're doing.",
	"Well structured and idiomatic. Ship it.",
	"This is textbook quality. Are you a compiler in disguise?",
	"I came to roast but I can only applaud. Bravo.",
	"The kind of code that makes reviewers smile.",
];

const ISSUE_TITLES = {
	critical: [
		"Using var instead of const/let",
		"SQL injection vulnerability",
		"Unhandled promise rejection",
		"Memory leak in event listener",
		"Hardcoded credentials",
		"No input validation",
		"Race condition in async flow",
		"Infinite loop risk",
		"Mutable global state",
		"No error boundaries",
	],
	warning: [
		"Missing error handling",
		"Magic numbers without constants",
		"Deeply nested callbacks",
		"Function too long (>50 lines)",
		"No TypeScript strict mode",
		"Console.log left in production code",
		"Implicit type coercion",
		"Missing accessibility attributes",
		"No loading states",
		"Inconsistent naming convention",
	],
	good: [
		"Clean separation of concerns",
		"Good use of TypeScript generics",
		"Proper error handling pattern",
		"Consistent code style",
		"Well-named variables",
		"Efficient algorithm choice",
		"Good use of immutability",
		"Proper async/await usage",
		"Clean function signatures",
		"Follows single responsibility principle",
	],
};

const ISSUE_DESCRIPTIONS = {
	critical: [
		"This is a serious security risk that should be addressed immediately before deployment.",
		"This pattern can lead to data corruption or loss under concurrent access.",
		"This will crash in production under specific conditions. Fix it now.",
		"Memory will grow unbounded over time, eventually killing the process.",
	],
	warning: [
		"Not a blocker, but this will bite you during maintenance.",
		"This makes the code harder to read and reason about.",
		"Consider refactoring this before it becomes technical debt.",
		"Future developers (including future you) will thank you for fixing this.",
	],
	good: [
		"This is exactly how it should be done. Well played.",
		"Clean and idiomatic. This pattern scales well.",
		"Shows good understanding of the language's strengths.",
		"This makes the codebase more maintainable. Keep it up.",
	],
};

function verdictForScore(score: number) {
	if (score < 2) return "needs_serious_help" as const;
	if (score < 4) return "bad_practices" as const;
	if (score < 6) return "mediocre" as const;
	if (score < 8) return "decent" as const;
	return "clean_code" as const;
}

function generateIssues(verdict: (typeof VERDICTS)[number]) {
	const count = faker.number.int({ min: 2, max: 5 });
	const issues: {
		severity: (typeof SEVERITIES)[number];
		title: string;
		description: string;
		order: number;
	}[] = [];

	for (let i = 0; i < count; i++) {
		let severity: (typeof SEVERITIES)[number];

		if (verdict === "needs_serious_help" || verdict === "bad_practices") {
			severity = faker.helpers.weightedArrayElement([
				{ value: "critical", weight: 5 },
				{ value: "warning", weight: 3 },
				{ value: "good", weight: 1 },
			]);
		} else if (verdict === "mediocre") {
			severity = faker.helpers.weightedArrayElement([
				{ value: "critical", weight: 2 },
				{ value: "warning", weight: 5 },
				{ value: "good", weight: 2 },
			]);
		} else {
			severity = faker.helpers.weightedArrayElement([
				{ value: "critical", weight: 1 },
				{ value: "warning", weight: 2 },
				{ value: "good", weight: 5 },
			]);
		}

		issues.push({
			severity,
			title: faker.helpers.arrayElement(ISSUE_TITLES[severity]),
			description: faker.helpers.arrayElement(ISSUE_DESCRIPTIONS[severity]),
			order: i,
		});
	}

	return issues;
}

async function seed() {
	const client = postgres(process.env.DATABASE_URL!);
	const db = drizzle(client, { casing: "snake_case" });

	console.log("Seeding 100 roasts...");

	for (let i = 0; i < 100; i++) {
		const language = faker.helpers.arrayElement(LANGUAGES);
		const snippets = CODE_SNIPPETS[language];
		const code = faker.helpers.arrayElement(snippets);
		const lineCount = code.split("\n").length;
		const score =
			Math.round(
				faker.number.float({ min: 0, max: 10, fractionDigits: 1 }) * 10,
			) / 10;
		const verdict = verdictForScore(score);
		const roastMode = faker.datatype.boolean({ probability: 0.4 });

		const [roast] = await db
			.insert(roasts)
			.values({
				code,
				language,
				lineCount,
				roastMode,
				score,
				verdict,
				roastComment: faker.helpers.arrayElement(ROAST_COMMENTS),
				improvedCode: faker.datatype.boolean({ probability: 0.7 })
					? code
					: null,
				createdAt: faker.date.recent({ days: 30 }),
			})
			.returning({ id: roasts.id });

		const issues = generateIssues(verdict);

		if (issues.length > 0) {
			await db.insert(roastIssues).values(
				issues.map((issue) => ({
					roastId: roast.id,
					...issue,
				})),
			);
		}
	}

	console.log("Done! 100 roasts seeded.");
	await client.end();
}

seed().catch((err) => {
	console.error("Seed failed:", err);
	process.exit(1);
});
