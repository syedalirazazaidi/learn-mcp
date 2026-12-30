import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { NoteId, NoteSummary } from "../notes/schemas.ts";
import { readNote, removeNote } from "../notes/store.ts";

const DeleteNoteInput = z.object({ id: NoteId });

const DeleteNoteOutput = z.object({ deleted: NoteSummary });

export function registerDeleteNote(server: McpServer, notesChanged: () => void): void {
	server.registerTool(
		"delete_note",
		{
			title: "Delete an account note",
			description:
				"Permanently delete one saved account note by its ID. This cannot be undone. " +
				"If you don't know the ID, call list_notes first; to read the note before deleting it, call get_note.",
			inputSchema: DeleteNoteInput,
			outputSchema: DeleteNoteOutput,
			// destructiveHint tells the host to ask the user before calling it.
			// Deleting the same note twice changes nothing more, so it is idempotent.
			annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
		},
		async ({ id }) => {
			const note = await readNote(id);
			if (!note) {
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `No note has the ID ${id}, so nothing was deleted. It may already be gone: call list_notes to see the notes that exist.`,
						},
					],
				};
			}
			await removeNote(id);
			// Its note:// resource is gone, so the resource list changed.
			notesChanged();
			const { body: _body, ...deleted } = note;
			return {
				content: [{ type: "text", text: `Deleted note ${note.id} ("${note.title}").` }],
				structuredContent: { deleted },
			};
		},
	);
}
