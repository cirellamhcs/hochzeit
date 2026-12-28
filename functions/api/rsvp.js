// POST /api/rsvp  –  speichert eine Rückmeldung
export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: "Ungültige Anfrage." }, 400);
  }

  // Honeypot gegen Spam-Bots: echte Gäste sehen dieses Feld nicht
  if (data.website) return json({ ok: true });

  const name = String(data.name ?? "").trim().slice(0, 120);
  const attending = data.attending === "yes" ? 1 : data.attending === "no" ? 0 : null;
  const vegetarian =
    attending === 1 ? (data.vegetarian === "yes" ? 1 : data.vegetarian === "no" ? 0 : null) : null;
  const message = String(data.message ?? "").trim().slice(0, 1000) || null;

  if (!name) return json({ error: "Bitte gib deinen Namen an." }, 400);
  if (attending === null) return json({ error: "Bitte sag uns, ob du kommst." }, 400);
  if (attending === 1 && vegetarian === null)
    return json({ error: "Bitte sag uns, ob du vegetarisch isst." }, 400);

  await env.DB.prepare(
    "INSERT INTO rsvps (name, attending, vegetarian, message) VALUES (?, ?, ?, ?)"
  )
    .bind(name, attending, vegetarian, message)
    .run();

  return json({ ok: true });
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
