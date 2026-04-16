import { cn } from "@/lib/utils";

const STROKE = 4;

export interface ScoreRingProps {
	value: number;
	max?: number;
	size?: number;
	className?: string;
}

export function ScoreRing({
	value,
	max = 10,
	size = 180,
	className,
}: ScoreRingProps) {
	const ratio = Math.min(Math.max(value / max, 0), 1);
	const arcDeg = ratio * 360;

	const maskInner = size / 2 - STROKE;

	return (
		<div
			className={cn("relative shrink-0 rounded-full", className)}
			style={{ width: size, height: size }}
		>
			<div className="absolute inset-0 rounded-full border-4 border-border-primary" />

			<div
				className="absolute inset-0 rounded-full"
				style={{
					background: `conic-gradient(from 0deg, #10B981, #F59E0B ${arcDeg}deg, transparent ${arcDeg}deg)`,
					mask: `radial-gradient(circle, transparent ${maskInner}px, black ${maskInner}px)`,
					WebkitMask: `radial-gradient(circle, transparent ${maskInner}px, black ${maskInner}px)`,
				}}
			/>

			<div className="absolute inset-0 flex items-center justify-center gap-2">
				<span className="font-mono font-bold text-[48px] text-text-primary leading-none">
					{value}
				</span>
				<span className="font-mono font-normal text-[16px] text-text-tertiary leading-none">
					/{max}
				</span>
			</div>
		</div>
	);
}
