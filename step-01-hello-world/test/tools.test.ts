import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";
import { callTool, mcpRequest } from "./mcp-client.ts";

describe("MCP server", () => {
	it("lists both tools with read-only annotations", async () => {
		const response = await mcpRequest(1, "tools/list");
		const tools = response.result?.tools as Array<{ name: string; annotations?: { readOnlyHint?: boolean } }>;

		expect(tools.map((tool) => tool.name).sort()).toEqual(["get_time", "greet"]);
		for (const tool of tools) {
			expect(tool.annotations?.readOnlyHint).toBe(true);
		}
	});

	it("greets a person by name", async () => {
		const response = await callTool(2, "greet", { name: "Ali" });

		expect(response.result?.structuredContent).toEqual({ greeting: "Hello, Ali! Welcome to Stockroom." });
	});

	it("rejects an empty name before the tool runs", async () => {
		const response = await callTool(3, "greet", { name: "" });

		// Zod's min(1) refuses it, so no greeting is produced.
		const failed = response.error !== undefined || response.result?.isError === true;
		expect(failed).toBe(true);
	});

	it("tells the time in a named time zone", async () => {
		const response = await callTool(4, "get_time", { timezone: "Asia/Karachi" });
		const output = response.result?.structuredContent as { timezone: string; iso: string };

		expect(output.timezone).toBe("Asia/Karachi");
		expect(Number.isNaN(Date.parse(output.iso))).toBe(false);
	});

	it("uses UTC when no time zone is given", async () => {
		const response = await callTool(5, "get_time", {});
		const output = response.result?.structuredContent as { timezone: string };

		expect(output.timezone).toBe("UTC");
	});

	it("returns a recoverable error for an unknown time zone", async () => {
		const response = await callTool(6, "get_time", { timezone: "Mars/Base" });
		const content = response.result?.content as Array<{ text: string }>;

		expect(response.result?.isError).toBe(true);
		expect(content[0]?.text).toContain("Asia/Karachi");
	});

	it("answers 404 outside /mcp", async () => {
		const response = await exports.default.fetch("http://localhost/");

		expect(response.status).toBe(404);
	});
});
