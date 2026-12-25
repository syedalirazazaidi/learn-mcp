import { expect, it } from "vite-plus/test";
import { callTool } from "./mcp-client.ts";

// The server keeps no state of its own between requests: every note goes to KV.
// 20 notes saved at the same time must each come back with its own text, so no
// request can read or overwrite another's data.
it("keeps 20 concurrent notes apart", async () => {
	const bodies = Array.from({ length: 20 }, (_, index) => `Note number ${index + 1}`);

	const created = await Promise.all(
		bodies.map((body, index) => callTool(index + 1, "create_note", { title: `Concurrent ${index + 1}`, body })),
	);
	const ids = created.map((response) => (response.result?.structuredContent as { id: string }).id);
	expect(new Set(ids).size).toBe(20);

	const read = await Promise.all(ids.map((id, index) => callTool(100 + index, "get_note", { id })));
	read.forEach((response, index) => {
		expect((response.result?.structuredContent as { body: string }).body).toBe(bodies[index]);
	});
});
