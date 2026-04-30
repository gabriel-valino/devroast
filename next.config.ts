import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	reactCompiler: true,
	cacheComponents: true,
	serverExternalPackages: [
		"takumi-js",
		"@takumi-rs/core",
		"@takumi-rs/wasm",
		"@takumi-rs/helpers",
	],
};

export default nextConfig;
