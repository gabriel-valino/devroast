import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// O dotenv carrega as variáveis do arquivo especificado para o process.env
config({ path: ".env.local" });

export default defineConfig({
	schema: "./src/db/schema.ts",
	out: "./drizzle",
	dialect: "postgresql",
	casing: "snake_case",
	dbCredentials: {
		url: process.env.DATABASE_URL!,
	},
});