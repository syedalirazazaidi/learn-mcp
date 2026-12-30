import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-03",
		compatibilityDate: "2026-12-26",
		entrypoint,
		env: {
			// The notes live in Workers KV, which every copy of the Worker can read.
			// Never keep them in the Worker's memory: the next call may reach another copy.
			NOTES: bindings.kv({ id: "79de7c519b054ccba9c36617ea286ada" }),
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
