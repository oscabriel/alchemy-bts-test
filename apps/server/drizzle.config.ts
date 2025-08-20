import { defineConfig } from "drizzle-kit";
import { getLocalD1Path } from "@/db/local-db-path";

const IS_DEV = process.env.NODE_ENV === "development";

export default defineConfig({
	dialect: "sqlite",
	schema: "./src/db/schema",
	out: "./src/db/migrations",
	...(IS_DEV
		? {
				driver: "d1-http",
				dbCredentials: {
					accountId: process.env.CLOUDFLARE_ACCOUNT_ID || "",
					databaseId: process.env.CLOUDFLARE_DATABASE_ID || "",
					token: process.env.CLOUDFLARE_API_TOKEN || "",
				},
			}
		: {
				dbCredentials: {
					url: `file:${getLocalD1Path()}`,
				},
			}),
});
