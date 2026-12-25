import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { NoteSummary, UNTRUSTED_TEXT_NOTICE } from "../notes/schemas.ts";
import { listNotes } from "../notes/store.ts";

const ListNotesInput = z.object({
	limit: z
		.number()
		.int()
		.min(1)
		.max(50)
		.default(20)
		.describe("How many notes to return on this page, from 1 to 50. Defaults to 20."),
	cursor: z
		.string()
		.max(1000)
		.optional()
		.describe("The nextCursor from the previous list_notes result, to get the next page. Leave it out for the first page."),
});

const ListNotesOutput = z.object({
	notes: z.array(NoteSummary),
	nextCursor: z
		.string()
		.optional()
		.describe("Pass this as cursor to get the next page. Absent when there are no more notes."),
});

export function registerListNotes(server: McpServer): void {
	server.registerTool(
		"list_notes",
		{
			title: "List account notes",
			description:
				"List the sales rep's saved account notes as short summaries (ID, title, category, account and date), newest first on each page. " +
				"Use this to see which notes exist or to find a note's ID. It does not return the full note text: use get_note for that.",
			inputSchema: ListNotesInput,
			outputSchema: ListNotesOutput,
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ limit, cursor }) => {
			let page: z.infer<typeof ListNotesOutput>;
			try {
				page = await listNotes(limit, cursor);
			} catch {
				// Say how to recover instead of failing silently. Blame the cursor only when one was sent:
				// KV refuses a cursor it didn't issue, but it can also fail for reasons of its own.
				const text = cursor
					? "That cursor is not valid. Call list_notes again without a cursor to start from the first page."
					: "The notes couldn't be read just now. Try list_notes again in a moment.";
				return { isError: true, content: [{ type: "text", text }] };
			}

			if (page.notes.length === 0) {
				return {
					content: [{ type: "text", text: "There are no notes yet. Use create_note to save one." }],
					structuredContent: page,
				};
			}

			const lines = page.notes.map(
				(note) => `- ${note.id} · ${note.title} · ${note.category}${note.account ? ` · ${note.account}` : ""} · ${note.createdAt}`,
			);
			const more = page.nextCursor
				? `\nThere are more notes: call list_notes with cursor "${page.nextCursor}".`
				: "";
			return {
				content: [
					{
						type: "text",
						text: `Showing ${page.notes.length} notes. ${UNTRUSTED_TEXT_NOTICE}\n${lines.join("\n")}${more}`,
					},
				],
				structuredContent: page,
			};
		},
	);
}
