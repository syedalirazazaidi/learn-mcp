**Live MCP URL:** https://learn-mcp-step-01.akuraza6.workers.dev/mcp
Route: FDE Hackathon
Hours: in class 4 · at home 1 · total 5

# Step 01 notes

## What I built

A remote MCP server with two tools, `greet` and `get_time`, deployed to Cloudflare Workers as the Worker `learn-mcp-step-01`. It works in Claude and ChatGPT (see the screenshots).

## Choices

- The server is stateless: a new `McpServer` is built for every request.
- Tool inputs are checked with Zod, and both tools are marked read-only.

## How to run

In WSL, from this folder: `npm install`, `npm run dev` (local server at http://localhost:5173/mcp) and `npm test -- --run`.

## How to deploy

Sign in once with `npx cf auth login`, and register a workers.dev subdomain in the Cloudflare dashboard. Then `npm run deploy` (`cf deploy`) publishes the Worker to the live URL above.

## Reflection

1. **What I learned:** Tool calling through MCP doesn't need my own LLM API key. The model runs inside Claude or ChatGPT, and my server only runs the tools.
2. **What was hard and how I got past it:** The dev server wouldn't run on Windows because Smart App Control blocked native binaries. I fixed it by running everything in Ubuntu (WSL).
3. **What I will learn next on my own:** I want to build more tools on my own, so that my understanding of how tools work becomes clearer.