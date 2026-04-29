import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { TRPCReactProvider } from "@/trpc/client";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
	subsets: ["latin"],
	variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
	title: "devroast",
	description: "paste your code. get roasted.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" className="dark">
			<body
				className={`${jetbrainsMono.variable} bg-bg-page font-mono text-text-primary antialiased`}
			>
				<TRPCReactProvider>
					<header className="flex h-14 items-center justify-between border-border-primary border-b px-10">
						<Link href="/" className="flex items-center gap-2">
							<span className="font-bold text-emerald-500 text-xl">&gt;</span>
							<span className="font-medium text-lg text-text-primary">
								devroast
							</span>
						</Link>
						<nav className="flex items-center gap-6">
							<Link
								href="/leaderboard"
								className="text-[13px] text-text-secondary transition-colors hover:text-text-primary"
							>
								leaderboard
							</Link>
						</nav>
					</header>
					{children}
				</TRPCReactProvider>
			</body>
		</html>
	);
}
