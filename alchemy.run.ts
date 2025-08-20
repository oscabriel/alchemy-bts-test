import alchemy from "alchemy";
import { D1Database, Vite, Worker, WranglerJson } from "alchemy/cloudflare";
import { config } from "dotenv";

const stage = process.env.ALCHEMY_STAGE || "dev";

config({ path: `./.env.${stage}` });
config({ path: `./apps/web/.env.${stage}` });
config({ path: `./apps/server/.env.${stage}` });

const app = await alchemy("alchemy-bts-test", {
	stage,
});

const db = await D1Database("database", {
	name: `${app.name}-${stage}-db`,
	migrationsDir: "apps/server/src/db/migrations",
	adopt: true,
	readReplication: { mode: "auto" },
});

export const web = await Vite("web", {
	cwd: "apps/web",
	name: `${app.name}-${stage}-web`,
	assets: "dist",
	bindings: {
		VITE_SERVER_URL: process.env.VITE_SERVER_URL || "",
	},
	dev: {
		command: "bun run dev",
	},
});

export const server = await Worker("server", {
	cwd: "apps/server",
	name: `${app.name}-${stage}-server`,
	entrypoint: "src/index.ts",
	compatibility: "node",
	bindings: {
		DB: db,
		CORS_ORIGIN: process.env.CORS_ORIGIN || "",
		BETTER_AUTH_SECRET: alchemy.secret(process.env.BETTER_AUTH_SECRET || ""),
		BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || "",
	},
	dev: {
		port: 3000,
	},
});

await WranglerJson("wrangler-server", {
	worker: server,
});

await WranglerJson("wrangler-web", {
	worker: web,
});

console.log("\nDeployed via Alchemy:");
console.log(`  Web    -> ${web.url}`);
console.log(`  Server -> ${server.url}`);

await app.finalize();
