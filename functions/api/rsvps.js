// GET /api/rsvps  –  alle Rückmeldungen mit Personen (nur mit Admin-Passwort)
export async function onRequestGet({ request, env }) {
  const auth = request.headers.get("authorization") ?? "";
  const given = auth.replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_PASSWORD || !(await safeEqual(given, env.ADMIN_PASSWORD))) {
    return new Response(JSON.stringify({ error: "Falsches Passwort." }), {
      status: 401,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  const [rsvps, guests] = await env.DB.batch([
    env.DB.prepare("SELECT id, name, attending, vegetarian, message, created_at FROM rsvps ORDER BY created_at DESC, id DESC"),
    env.DB.prepare("SELECT id, rsvp_id, name, is_child, meal FROM guests ORDER BY id"),
  ]);

  const byRsvp = new Map();
  for (const g of guests.results) {
    if (!byRsvp.has(g.rsvp_id)) byRsvp.set(g.rsvp_id, []);
    byRsvp.get(g.rsvp_id).push({ name: g.name, child: g.is_child === 1, meal: g.meal });
  }

  const result = rsvps.results.map((r) => ({
    id: r.id,
    attending: r.attending === 1,
    message: r.message,
    created_at: r.created_at,
    // Altdaten aus der ersten Version (eine Person, nur vegetarisch ja/nein)
    guests: byRsvp.get(r.id) ?? [{
      name: r.name,
      child: false,
      meal: r.attending ? (r.vegetarian === 1 ? "vegetarisch" : r.vegetarian === 0 ? "fleisch" : null) : null,
    }],
  }));

  return new Response(JSON.stringify({ rsvps: result }), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

// Zeitkonstanter Vergleich über SHA-256-Hashes
async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
