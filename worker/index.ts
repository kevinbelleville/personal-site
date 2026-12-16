interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

const STORAGE_KEY = 'guestbook_entries_v1';
const MAX_ENTRIES = 100;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function readEntries(kv: KVNamespace): Promise<GuestbookEntry[]> {
  const raw = await kv.get(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GuestbookEntry[]) : [];
  } catch (err) {
    console.error(
      JSON.stringify({
        event: 'guestbook_parse_error',
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return [];
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/guestbook') {
      if (request.method === 'GET') {
        const entries = await readEntries(env.GUESTBOOK_KV);
        return jsonResponse({ entries });
      }

      if (request.method === 'POST') {
        let payload: { name?: unknown; message?: unknown; website?: unknown };
        try {
          payload = (await request.json()) as {
            name?: unknown;
            message?: unknown;
            website?: unknown;
          };
        } catch {
          return jsonResponse({ error: 'Invalid JSON body.' }, 400);
        }

        // Simple honeypot field: real visitors never fill this hidden input.
        if (
          typeof payload.website === 'string' &&
          payload.website.trim().length > 0
        ) {
          return jsonResponse({ ok: true }, 201);
        }

        const name =
          typeof payload.name === 'string'
            ? payload.name.trim().slice(0, 40)
            : '';
        const message =
          typeof payload.message === 'string'
            ? payload.message.trim().slice(0, 280)
            : '';

        if (name.length < 1 || message.length < 1) {
          return jsonResponse(
            { error: 'Please provide both a name and a short note.' },
            400
          );
        }

        const entry: GuestbookEntry = {
          id: crypto.randomUUID(),
          name,
          message,
          createdAt: new Date().toISOString(),
        };

        const existing = await readEntries(env.GUESTBOOK_KV);
        const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
        await env.GUESTBOOK_KV.put(STORAGE_KEY, JSON.stringify(updated));

        console.log(
          JSON.stringify({
            event: 'guestbook_entry_created',
            entryId: entry.id,
            totalEntries: updated.length,
          })
        );

        return jsonResponse({ entry, entries: updated }, 201);
      }

      return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    return jsonResponse({ error: 'Not found.' }, 404);
  },
} satisfies ExportedHandler<Env>;
