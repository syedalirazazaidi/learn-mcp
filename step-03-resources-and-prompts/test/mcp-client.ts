import { exports } from "cloudflare:workers";

// A tiny MCP client for tests. It sends one JSON-RPC request the way a
// 2026-07-28 client does: no initialize handshake, no session, and the
// protocol version and client capabilities on every request.
const PROTOCOL_VERSION = "2026-07-28";

type JsonRpcResponse = {
	jsonrpc: "2.0";
	id: number;
	result?: Record<string, unknown>;
	error?: { code: number; message: string };
};

export async function mcpRequest(
	id: number,
	method: string,
	params: Record<string, unknown> = {},
): Promise<JsonRpcResponse> {
	const headers: Record<string, string> = {
		// Real clients always send Host; the handler refuses requests without a known one.
		Host: "localhost",
		"Content-Type": "application/json",
		Accept: "application/json, text/event-stream",
		"MCP-Protocol-Version": PROTOCOL_VERSION,
		"Mcp-Method": method,
	};
	// tools/call, prompts/get and resources/read also name their target in a header,
	// so the request can be routed without reading the body.
	if ((method === "tools/call" || method === "prompts/get") && typeof params.name === "string") {
		headers["Mcp-Name"] = params.name;
	}
	if (method === "resources/read" && typeof params.uri === "string") {
		headers["Mcp-Name"] = params.uri;
	}

	// localhost, because the handler only accepts known hostnames.
	const response = await exports.default.fetch("http://localhost/mcp", {
		method: "POST",
		headers,
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method,
			params: {
				...params,
				_meta: {
					"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});

	const text = await response.text();
	// The server may answer as plain JSON or as one Server-Sent Event; accept both.
	const json = text.startsWith("{") ? text : text.split("\n").find((line) => line.startsWith("data:"))?.slice(5);
	if (json === undefined) {
		throw new Error(`Unexpected response (${response.status}): ${text}`);
	}
	return JSON.parse(json) as JsonRpcResponse;
}

export function callTool(id: number, name: string, args: Record<string, unknown>) {
	return mcpRequest(id, "tools/call", { name, arguments: args });
}
