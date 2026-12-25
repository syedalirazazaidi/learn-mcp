import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-02",
		compatibilityDate: "2026-12-25",
		entrypoint,
		env: {
			// The notes live in Workers KV, which every copy of the Worker can read.
			// Never keep them in the Worker's memory: the next call may reach another copy.
			NOTES: bindings.kv({ id: "bdbad419e46c4aac9b892f847fc49d60" }),
		},
		observability: {
			enabled: true,
			logs: {
				enabled: true,
			},
			traces: {
				enabled: true,
				headSamplingRate: 0.05,
			},
			issues: {
				enabled: true,
			},
		},
	},
});
