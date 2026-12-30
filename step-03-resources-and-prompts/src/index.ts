import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server.ts";

// Built once, when the Worker starts. It holds only the factory, never request data,
// so it is safe to share across requests.
const mcpHandler = createMcpHandler(() => createServer({ notesChanged }));

// Tells every open subscriptions/listen stream that the note:// resource list changed.
// The handler's change bus lives in this copy of the Worker only, so a client listening
// on another copy isn't told. That is fine here: any client still sees the new list the
// next time it asks for resources/list. (Reaching every copy needs a shared bus.)
function notesChanged(): void {
	mcpHandler.notify.resourcesChanged();
}

export default {
	fetch(request, env, ctx) {
		const url = new URL(request.url);
		if (url.pathname === "/mcp") {
			return mcpHandler(request, env, ctx);
		}
		return new Response("Not found. The MCP endpoint is /mcp.", { status: 404 });
	},
} satisfies ExportedHandler;
