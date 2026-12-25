import { expect, it } from "vite-plus/test";
import { callTool } from "./mcp-client.ts";

// Instruction 5: prove the server keeps no state between requests.
// If anything about a request leaked into module scope, concurrent calls
// could read each other's data and some replies would carry the wrong name.
it("keeps 20 concurrent greet calls apart", async () => {
	const names = Array.from({ length: 20 }, (_, index) => `User-${index + 1}`);

	const responses = await Promise.all(names.map((name, index) => callTool(index + 1, "greet", { name })));

	responses.forEach((response, index) => {
		expect(response.id).toBe(index + 1);
		expect(response.result?.structuredContent).toEqual({
			greeting: `Hello, ${names[index]}! Welcome to Stockroom.`,
		});
	});
});
