import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const GetTimeInput = z.object({
	timezone: z
		.string()
		.max(64)
		.optional()
		.describe(
			'An IANA time zone name, such as "Asia/Karachi" or "Europe/London". Leave it out for UTC.',
		),
});

const GetTimeOutput = z.object({
	timezone: z.string(),
	iso: z.string(),
	formatted: z.string(),
});

// Intl throws on an unknown zone, so we check first and return a clear error instead of crashing.
function isValidTimeZone(timeZone: string): boolean {
	try {
		new Intl.DateTimeFormat("en-US", { timeZone });
		return true;
	} catch {
		return false;
	}
}

export function registerGetTime(server: McpServer): void {
	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Get the current date and time, optionally in a given time zone. Use this when the user asks what time or date it is, anywhere in the world.",
			inputSchema: GetTimeInput,
			outputSchema: GetTimeOutput,
			// Read-only, but not idempotent: the answer changes every second.
			annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: false },
		},
		async ({ timezone = "UTC" }) => {
			if (!isValidTimeZone(timezone)) {
				// A recoverable error: the model reads this and can retry with a valid name.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `"${timezone}" is not a known IANA time zone. Try a name like "Asia/Karachi" or "America/New_York".`,
						},
					],
				};
			}
			const now = new Date();
			const formatted = new Intl.DateTimeFormat("en-GB", {
				timeZone: timezone,
				dateStyle: "full",
				timeStyle: "long",
			}).format(now);
			const output = { timezone, iso: now.toISOString(), formatted };
			return {
				content: [{ type: "text", text: `It is ${formatted} in ${timezone}.` }],
				structuredContent: output,
			};
		},
	);
}
