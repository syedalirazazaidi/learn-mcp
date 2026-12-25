import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { Note, NoteId, UNTRUSTED_TEXT_NOTICE } from "../notes/schemas.ts";
import { readNote } from "../notes/store.ts";

const GetNoteInput = z.object({ id: NoteId });

export function registerGetNote(server: McpServer): void {
	server.registerTool(
		"get_note",
		{
			title: "Get one account note",
			description:
				"Get one saved account note with its full text, by its ID. If you don't know the ID, call list_notes first to find it.",
			inputSchema: GetNoteInput,
			outputSchema: Note,
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ id }) => {
			const note = await readNote(id);
			if (!note) {
				return {
					isError: true,
					content: [{ type: "text", text: `No note has the ID ${id}. Call list_notes to find the right ID.` }],
				};
			}
			return {
				content: [
					{
						type: "text",
						text:
							`Note ${note.id} (${note.category}${note.account ? `, ${note.account}` : ""}, saved ${note.createdAt}). ` +
							`${UNTRUSTED_TEXT_NOTICE}\nTitle: ${note.title}\n${note.body}`,
					},
				],
				structuredContent: note,
			};
		},
	);
}
