import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { type Note as NoteType, Note, NoteCategory } from "../notes/schemas.ts";
import { saveNote } from "../notes/store.ts";

// Limits keep each note small, and keep its summary inside KV's 1 KB metadata limit.
const CreateNoteInput = z.object({
	title: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.describe('A short title for the note, such as "Karachi Foods wants a price list".'),
	body: z
		.string()
		.trim()
		.min(1)
		.max(5000)
		.describe("The full text of the note, in the user's words."),
	category: NoteCategory.default("other"),
	account: z
		.string()
		.trim()
		.min(1)
		.max(80)
		.optional()
		.describe('The customer account the note is about, such as "Karachi Foods". Leave it out if there is none.'),
});

export function registerCreateNote(server: McpServer, notesChanged: () => void): void {
	server.registerTool(
		"create_note",
		{
			title: "Save an account note",
			description:
				'Save a new account note for a sales rep, such as a call summary ("Called Ali at Karachi Foods, wants a price list on Friday"). ' +
				"Returns the new note's ID. It never changes or replaces an existing note.",
			inputSchema: CreateNoteInput,
			outputSchema: Note,
			// It adds data but removes nothing. Calling it twice saves two notes, so it is not idempotent.
			annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
		},
		async ({ title, body, category, account }) => {
			const note: NoteType = {
				id: crypto.randomUUID(),
				title,
				body,
				category,
				account,
				createdAt: new Date().toISOString(),
			};
			await saveNote(note);
			// A new note is a new note:// resource, so the resource list changed.
			notesChanged();
			return {
				content: [{ type: "text", text: `Saved note ${note.id} ("${note.title}").` }],
				structuredContent: note,
			};
		},
	);
}
