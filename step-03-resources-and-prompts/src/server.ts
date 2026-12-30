import { McpServer } from "@modelcontextprotocol/server";
import { registerSummarizeNotes } from "./prompts/summarize-notes.ts";
import { registerNoteResource } from "./resources/note-resource.ts";
import { registerCreateNote } from "./tools/create-note.ts";
import { registerDeleteNote } from "./tools/delete-note.ts";
import { registerGetNote } from "./tools/get-note.ts";
import { registerListNotes } from "./tools/list-notes.ts";

export type ServerOptions = {
	// Called after a note is created or deleted, so clients can be told the list of
	// note:// resources changed. index.ts wires it to the handler's notify controls.
	notesChanged: () => void;
};

// The handler calls this factory for EVERY request, so no two requests ever share
// a server or anything stored on it. Never create the McpServer at module level.
export function createServer({ notesChanged }: ServerOptions): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-03", version: "1.0.0" });
	registerListNotes(server);
	registerGetNote(server);
	registerCreateNote(server, notesChanged);
	registerDeleteNote(server, notesChanged);
	registerNoteResource(server);
	registerSummarizeNotes(server);
	return server;
}
