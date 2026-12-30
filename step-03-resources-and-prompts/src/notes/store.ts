import { env } from "cloudflare:workers";
import { Note, type NoteSummary } from "./schemas.ts";

// Every note is stored under "note:<id>". Its summary also goes in the key's metadata,
// so list_notes can show titles without reading every note's full text.
const PREFIX = "note:";

type NoteMetadata = Omit<NoteSummary, "id">;

export async function saveNote(note: Note): Promise<void> {
	const metadata: NoteMetadata = {
		title: note.title,
		category: note.category,
		account: note.account,
		createdAt: note.createdAt,
	};
	await env.NOTES.put(PREFIX + note.id, JSON.stringify(note), { metadata });
}

export async function readNote(id: string): Promise<Note | null> {
	const stored: unknown = await env.NOTES.get(PREFIX + id, "json");
	if (stored === null) {
		return null;
	}
	// Check what came back from storage instead of trusting it blindly.
	const parsed = Note.safeParse(stored);
	return parsed.success ? parsed.data : null;
}

export async function removeNote(id: string): Promise<void> {
	await env.NOTES.delete(PREFIX + id);
}

export async function listNotes(
	limit: number,
	cursor: string | undefined,
): Promise<{ notes: NoteSummary[]; nextCursor?: string }> {
	const page = await env.NOTES.list<NoteMetadata>({ prefix: PREFIX, limit, cursor });

	const notes: NoteSummary[] = page.keys.map((key) => ({
		id: key.name.slice(PREFIX.length),
		title: key.metadata?.title ?? "(untitled)",
		category: key.metadata?.category ?? "other",
		account: key.metadata?.account,
		createdAt: key.metadata?.createdAt ?? "",
	}));
	// KV lists keys in key order, not by date, so sort each page newest first.
	notes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

	return page.list_complete ? { notes } : { notes, nextCursor: page.cursor };
}
