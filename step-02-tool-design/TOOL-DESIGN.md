# Bad tool vs good tool: `remove` vs `delete_note`

The model never reads our code. It picks a tool, and fills in its arguments, only from the tool's name, description, schema and annotations. This compares a deliberately bad version, [src/bad-design/remove.ts](src/bad-design/remove.ts) (never registered), with the real one, [src/tools/delete-note.ts](src/tools/delete-note.ts).

| | Bad: `remove` | Good: `delete_note` |
| --- | --- | --- |
| Name | `remove`: remove what? | `delete_note`: the user's own words |
| Description | None | What it does, that it can't be undone, and to use `list_notes` or `get_note` first |
| Input | `input`: any string | `id`: a UUID, "exactly as list_notes or create_note returned it" |
| Annotations | None | `destructiveHint: true`, `idempotentHint: true` |
| Success | `ok` | `Deleted note <id> ("<title>")`, plus structured content |
| Note not found | Throws `ERR_404` | A tool error that says nothing was deleted and to call `list_notes` |

## Why the good version gets called correctly more often

1. **It gets found.** claude.ai searches a connector's tools for words from the user's request. "Delete my Karachi Foods note" matches `delete_note`; nothing matches `remove`.
2. **The model knows when to use it.** Without a description, the model can only guess from the name. The good description also points to `list_notes` when it has no ID, so it finds the ID instead of inventing one.
3. **Bad arguments stop at the door.** `input` accepts a title, a sentence or nothing useful. The UUID schema refuses anything that isn't an ID, with a clear message, before the handler runs.
4. **The host asks before deleting.** With `destructiveHint`, Claude and ChatGPT ask the user to confirm. Without annotations, a host may treat the call like any other, and a wrong delete happens in front of the customer's staff.
5. **Failures can be recovered.** `ERR_404` reads like a broken server, so the model tells the user the server is down. The good error says what happened and what to do next, so the model calls `list_notes` and tries again.
6. **The answer can be used.** `ok` gives the model nothing to tell the user. The good result names the note that was deleted.
