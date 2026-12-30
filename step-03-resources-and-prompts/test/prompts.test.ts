import { describe, expect, it } from "vitest";
import { mcpRequest } from "./mcp-client.ts";

type PromptMessage = { role: string; content: { type: string; text: string } };

describe("summarize_notes prompt", () => {
	it("is listed with one optional tag argument", async () => {
		const response = await mcpRequest(1, "prompts/list");
		const prompts = response.result?.prompts as { name: string; arguments?: { name: string; required?: boolean }[] }[];
		const prompt = prompts.find((p) => p.name === "summarize_notes");
		expect(prompt?.arguments).toEqual([expect.objectContaining({ name: "tag", required: false })]);
	});

	it("builds a message that tells the model to use the notes tools and resources", async () => {
		const response = await mcpRequest(2, "prompts/get", { name: "summarize_notes", arguments: {} });
		const messages = response.result?.messages as PromptMessage[];
		expect(messages).toHaveLength(1);
		expect(messages[0]?.role).toBe("user");
		const text = messages[0]?.content.text ?? "";
		expect(text).toContain("all of my notes");
		expect(text).toContain("list_notes");
		expect(text).toContain("get_note");
		expect(text).toContain("note://");
	});

	it("narrows the summary to one category or account when a tag is given", async () => {
		const response = await mcpRequest(3, "prompts/get", { name: "summarize_notes", arguments: { tag: "Karachi Foods" } });
		const text = (response.result?.messages as PromptMessage[])[0]?.content.text ?? "";
		expect(text).toContain('"Karachi Foods"');
		expect(text).not.toContain("all of my notes");
	});

	it("refuses an empty tag", async () => {
		const response = await mcpRequest(4, "prompts/get", { name: "summarize_notes", arguments: { tag: "   " } });
		expect(response.error).toBeDefined();
	});
});
