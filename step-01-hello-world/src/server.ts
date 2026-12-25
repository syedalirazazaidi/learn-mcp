import { McpServer } from "@modelcontextprotocol/server";
import { registerGetTime } from "./tools/get-time.ts";
import { registerGreet } from "./tools/greet.ts";

// The handler calls this factory for EVERY request, so no two requests ever share
// a server or anything stored on it. Never create the McpServer at module level.
export function createServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });
	registerGreet(server);
	registerGetTime(server);
	return server;
}
