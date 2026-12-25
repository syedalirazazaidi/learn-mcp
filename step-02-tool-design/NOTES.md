**Live MCP URL:** https://learn-mcp-step-02.akuraza6.workers.dev/mcp
Route: FDE Hackathon

# Step 02 notes

## What I built

A notes toolset for Stockroom's sales reps: `list_notes`, `get_note`, `create_note` and `delete_note`, stored in Workers KV (binding `NOTES`) and deployed to Cloudflare Workers as the Worker `learn-mcp-step-02`. It works in Claude and ChatGPT (see the screenshots). [TOOL-DESIGN.md](TOOL-DESIGN.md) compares a deliberately bad tool with `delete_note`.

## Choices

- Notes live in KV, not in the Worker's memory, because another copy of the Worker may answer the next call.
- Read tools are `readOnlyHint`; `delete_note` is `destructiveHint`, so ChatGPT asked me to allow the delete first.
- Optional fields instead of nullable ones: `type: ["string", "null"]` gave a schema portability warning in the Inspector.

## How to run

In WSL, from this folder: `npm install`, `npm run dev` (local server at http://localhost:5173/mcp) and `npm test -- --run`.

## How to deploy

Create the KV namespace once (`npx cf kv namespaces create --title learn-mcp-step-02-notes`) and put its ID in `cloudflare.config.ts`. Then `npm run deploy` publishes the Worker to the live URL above.

## Reflection

1. **What I learned:** I created separate tool for each action, e.g. create_note,list_notes and delete_note, not one tool for everything, because each tool has its own annotation, so the host asks me before a delete.
2. **What was hard and how I got past it:** The MCP Inspector showed a warning because some fields returned null, and some clients can't read a field that can be a string or null. I made those fields optional instead of null, and added a test so the warning can't come back.
3. **What I will learn next on my own:** I want a stronger grip on MCP, and to write better tool titles and descriptions so that the model calls my tools more exactly.
