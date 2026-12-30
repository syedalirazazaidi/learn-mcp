**Live MCP URL:** https://learn-mcp-step-03.akuraza6.workers.dev/mcp

# Step 03: Resources and Prompts

## What I built

The step 02 notes server, deployed to Cloudflare Workers as `learn-mcp-step-03` with its own KV namespace, now offering all three MCP primitives:

- **Tools:** `list_notes`, `get_note`, `create_note`, `delete_note` (unchanged).
- **Resource:** every note at `note://{id}`, listed by `resources/list` and read with `resources/read`. Creating or deleting a note sends `notifications/resources/list_changed`.
- **Prompt:** `summarize_notes`, with an optional `tag` argument.

## Tool, resource or prompt?

| Feature | Primitive | Why |
| --- | --- | --- |
| `list_notes`, `get_note` | Tool | The model decides when it needs notes and passes the ID or cursor itself. |
| `create_note`, `delete_note` | Tool | They change data, so they need annotations the host can see (`destructiveHint` on delete). |
| `note://{id}` | Resource | Fixed data at an address that the user or app chooses to attach. Reading it changes nothing. |
| `summarize_notes` | Prompt | A task a person starts on purpose, from a menu. It only builds a message; the tools and resources do the work. |

Nothing should move. A search by word would be a tool, not a resource, because the model chooses the word at the moment it searches.

## Prompts and skills

Prompts are still in the MCP spec, but few servers use them: the user has to find and pick them from a menu, and many clients show them differently or not at all. A skill served over MCP (step 10) is different: the **model** picks it, it **loads only when the task needs it**, and it works in any client that can read resources, so the same know-how reaches every user without them choosing it.

Our notes have no tags, so the prompt's `tag` matches a note's category or account.

## The list-changed notification

It reaches only a client with an open `subscriptions/listen` stream on the same copy of the Worker, because the handler's change bus lives in that copy's memory. That is fine here: any client still sees new notes the next time it asks for `resources/list`.

I checked it with curl against `npm run dev`: one terminal held a `subscriptions/listen` stream open, another created a note, and the stream received `notifications/subscriptions/acknowledged` and then `notifications/resources/list_changed`. (Vitest can't keep one request's stream open while another writes to it, so this is checked by hand.)

## How each client shows resources and prompts

| Client | Tools | Resources (attach a note) | Prompt (`summarize_notes`) |
| --- | --- | --- | --- |
| claude.ai | Work (`claude-2.png`) | Not listed under **+ → Plugins → Files**, though Figma's resources are, even after I removed and re-added the connector | Listed under **+ → Plugins** as "Summarize my notes"; it is inserted as a file and the model then calls the notes tools (`claude.png`) |
| ChatGPT | Work (`chatgpt.png`) | No menu: only the connector itself can be picked (`chatgpt-2.png`) | No menu |
| MCP Inspector, live server | Work | Listed and read (`inspector-resource.png`) | Returns the message |

The live server does return the notes: I checked `resources/list` with curl, under both the 2026-07-28 and the 2025-06-18 protocol. So the resource is shown in the Inspector, as the step allows. Every note can still be reached through the tools in any client, which is why the tools stay.

## What I fixed after testing

In the Inspector, every note in `resources/list` was called "Account note", so a user could not tell which one to attach: each listed note took the template's title. I gave each listed note its own `title`, and added a test that fails if a listed note is called "Account note" again.

## How to run

`npm install`, then `npm run dev` (local server at `http://localhost:5173/mcp`) and `npm test -- --run`.

## How to deploy

`npm run deploy` (runs `cf deploy`). The KV namespace was created once with `npx cf kv namespaces create --title learn-mcp-step-03-notes`.

## Reflection

In this step I learned how to turn each note into a resource that a user can attach, and that not every app shows resources. claude.ai didn't show my notes to attach, even after I reconnected the connector, so I checked with curl that the live server returns them and then showed and read the resource in the MCP Inspector. Next I will make more resources and practise them more.
