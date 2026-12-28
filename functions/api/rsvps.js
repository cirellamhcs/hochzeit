// GET /api/rsvps  –  alle Rückmeldungen (nur mit Admin-Passwort)
export async function onRequestGet({ request, env }) {
  const auth = request.headers.get("authorization") ?? "";
  const given = auth.replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_PASSWORD || !(await safeEqual(given, env.ADMIN_PASSWORD))) {
    return new Response(JSON.stringify({ error: "Falsches Passwort." }), {
      status: 401,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  const { results } = await env.DB.prepare(
    "SELECT id, name, attending, vegetarian, message, created_at FROM rsvps ORDER BY created_at DESC"
  ).all();

  return new Response(JSON.stringify({ rsvps: results }), {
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
