"use client";

import { useMutation } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Toggle, ToggleLabel } from "@/components/ui/toggle";
import { detectLanguage, type SupportedLanguage } from "@/lib/detect-language";
import { useTRPC } from "@/trpc/client";

const sampleCode = `function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price;
  }

  if (total > 100) {
    console.log("discount applied");
    total = total * 0.9;
  }

  // TODO: handle tax calculation
  // TODO: handle currency conversion

  return total;
}`;

function CodeEditorBoxSkeleton() {
	return (
		<div className="w-full max-w-195 overflow-hidden border border-border-primary bg-bg-input">
			<div className="flex h-10 items-center justify-between border-border-primary border-b px-4">
				<div className="flex items-center gap-2">
					<span className="size-3 rounded-full bg-red-500" />
					<span className="size-3 rounded-full bg-amber-500" />
					<span className="size-3 rounded-full bg-emerald-500" />
				</div>
				<span className="inline-block h-3 w-20 animate-pulse rounded-sm bg-border-primary" />
			</div>
			<div className="h-[320px] bg-bg-input" />
		</div>
	);
}

const CodeEditorBox = dynamic(
	() => import("@/components/code-editor-box").then((m) => m.CodeEditorBox),
	{
		ssr: false,
		loading: () => <CodeEditorBoxSkeleton />,
	},
);

export function HomeEditor() {
	const [code, setCode] = useState(sampleCode);
	const [language, setLanguage] = useState<SupportedLanguage>("javascript");
	const [isAutoDetect, setIsAutoDetect] = useState(true);
	const [roastMode, setRoastMode] = useState(true);
	const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const router = useRouter();
	const trpc = useTRPC();

	const submitMutation = useMutation(
		trpc.roasts.submit.mutationOptions({
			onSuccess: (data) => {
				router.push(`/roast/${data.id}`);
			},
		}),
	);

	function handleCodeChange(newCode: string) {
		setCode(newCode);
		if (isAutoDetect) {
			if (debounceRef.current) clearTimeout(debounceRef.current);
			debounceRef.current = setTimeout(() => {
				setLanguage(detectLanguage(newCode));
			}, 300);
		}
	}

	function handleLanguageChange(lang: SupportedLanguage) {
		setLanguage(lang);
		setIsAutoDetect(false);
	}

	function handleLanguageReset() {
		setIsAutoDetect(true);
		setLanguage(detectLanguage(code));
	}

	function handleSubmit() {
		if (!code.trim() || submitMutation.isPending) return;
		submitMutation.mutate({ code, language, roastMode });
	}

	return (
		<>
			<CodeEditorBox
				value={code}
				language={language}
				isAuto={isAutoDetect}
				onChange={handleCodeChange}
				onLanguageChange={handleLanguageChange}
				onLanguageReset={handleLanguageReset}
			/>

			<div className="flex w-full max-w-195 items-center justify-between">
				<div className="flex items-center gap-4">
					<Toggle
						defaultChecked
						onCheckedChange={(checked) => setRoastMode(checked)}
					>
						<ToggleLabel>roast mode</ToggleLabel>
					</Toggle>
					<span className="font-sans text-[12px] text-text-tertiary">
						{"// maximum sarcasm enabled"}
					</span>
				</div>
				<Button
					variant="primary"
					disabled={!code.trim() || submitMutation.isPending}
					className="disabled:cursor-not-allowed"
					onClick={handleSubmit}
				>
					{submitMutation.isPending ? "$ roasting..." : "$ roast_my_code"}
				</Button>
			</div>

			{submitMutation.isError && (
				<p className="w-full max-w-195 font-mono text-[12px] text-red-400">
					{"// error: "}
					{submitMutation.error?.message ?? "something went wrong"}
				</p>
			)}
		</>
	);
}
