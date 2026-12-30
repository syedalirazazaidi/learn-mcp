import { type McpServer, ResourceNotFoundError, ResourceTemplate } from "@modelcontextprotocol/server";
import { NoteId, UNTRUSTED_TEXT_NOTICE } from "../notes/schemas.ts";
import { listNotes, readNote } from "../notes/store.ts";

// The most notes resources/list shows. The template still lets a client read any
// note by its ID, so a note left out of the list is never out of reach.
const LIST_LIMIT = 100;

// Every note is also a resource at note://<id>. Unlike a tool, a resource is not
// called by the model: the host app or the user chooses which ones to attach.
// Reading one only reads: it never changes the note (that would be a tool's job).
export function registerNoteResource(server: McpServer): void {
	server.registerResource(
		"note",
		new ResourceTemplate("note://{id}", {
			list: async () => {
				const { notes } = await listNotes(LIST_LIMIT, undefined);
				return {
					resources: notes.map((note) => ({
						uri: `note://${note.id}`,
						name: note.title,
						// Without its own title, each note takes the template's "Account note",
						// and every entry in a client's attach menu looks the same.
						title: note.title,
						description: [note.category, note.account, note.createdAt.slice(0, 10)].filter(Boolean).join(" · "),
						mimeType: "text/plain",
					})),
				};
			},
		}),
		{
			title: "Account note",
			description: "One saved account note: its title, category, account and full text. Attach it to give the model the whole note.",
			mimeType: "text/plain",
		},
		async (uri, { id }) => {
			// The ID comes from the URI, which anyone can type, so check it like tool input.
			const parsedId = NoteId.safeParse(id);
			const note = parsedId.success ? await readNote(parsedId.data) : null;
			if (!note) {
				// The spec's "resource not found" error, which echoes the URI so the client knows which one.
				throw new ResourceNotFoundError(uri.href, `No note exists at ${uri.href}. Call list_notes or resources/list to see the notes that exist.`);
			}
			const text = [
				UNTRUSTED_TEXT_NOTICE,
				"",
				`Title: ${note.title}`,
				`Category: ${note.category}`,
				...(note.account ? [`Account: ${note.account}`] : []),
				`Saved: ${note.createdAt}`,
				"",
				note.body,
			].join("\n");
			return { contents: [{ uri: uri.href, mimeType: "text/plain", text }] };
		},
	);
}
