import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
	plugins: [cloudflareTest({ config: true })],
	test: {
		// The first request loads the MCP SDK into the Workers runtime, which can take
		// over 10 seconds when the project sits on a Windows drive under WSL.
		testTimeout: 60_000,
	},
});
