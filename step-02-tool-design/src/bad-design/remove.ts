import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { readNote, removeNote } from "../notes/store.ts";

// DELIBERATELY BAD: a badly designed version of delete_note, kept only to compare
// with the good one (see TOOL-DESIGN.md). It is never registered on the server.
// Every problem below is on purpose; don't copy this pattern.
export function registerBadRemove(server: McpServer): void {
	server.registerTool(
		// Vague name: "remove" what? A note, a tag, a user? A search for "delete note" won't find it.
		"remove",
		{
			// No title, no description: the model must guess what it does and when to use it.
			// Loose schema: any string, no format, no limit, and a name that says nothing.
			inputSchema: z.object({ input: z.string() }),
			// No annotations: the host can't tell that this deletes data, so it may not ask first.
		},
		async ({ input }) => {
			const note = await readNote(input);
			if (!note) {
				// An opaque error: the model can't tell a wrong ID from a broken server.
				throw new Error("ERR_404");
			}
			await removeNote(input);
			// Bare success: no ID, no title, nothing the model can tell the user.
			return { content: [{ type: "text", text: "ok" }] };
		},
	);
}
