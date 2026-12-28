// POST /api/rsvp  –  speichert eine Rückmeldung (ein Haushalt, mehrere Personen)
const MEALS = ["fleisch", "fisch", "vegetarisch", "nichts"];
const MAX_GUESTS = 15;

export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: "Ungültige Anfrage." }, 400);
  }

  // Honeypot gegen Spam-Bots: echte Gäste sehen dieses Feld nicht
  if (data.website) return json({ ok: true });

  const attending = data.attending === "yes" ? 1 : data.attending === "no" ? 0 : null;
  if (attending === null) return json({ error: "Bitte sagt uns, ob ihr kommt." }, 400);

  const raw = Array.isArray(data.guests) ? data.guests : [];
  if (raw.length === 0) return json({ error: "Bitte gebt mindestens eine Person an." }, 400);
  if (raw.length > MAX_GUESTS) return json({ error: `Maximal ${MAX_GUESTS} Personen pro Rückmeldung.` }, 400);

  const guests = [];
  for (const [i, g] of raw.entries()) {
    const name = String(g?.name ?? "").trim().slice(0, 120);
    if (!name) return json({ error: `Bitte gib den Namen von Person ${i + 1} an.` }, 400);
    let meal = null;
    if (attending) {
      meal = MEALS.includes(g?.meal) ? g.meal : null;
      if (!meal) return json({ error: `Bitte wähle das Essen für ${name}.` }, 400);
    }
    guests.push({ name, child: g?.child ? 1 : 0, meal });
  }

  const message = String(data.message ?? "").trim().slice(0, 1000) || null;
  const label = guests.map((g) => g.name).join(", ").slice(0, 500);

  const row = await env.DB.prepare(
    "INSERT INTO rsvps (name, attending, message) VALUES (?, ?, ?) RETURNING id"
  ).bind(label, attending, message).first();

  try {
    await env.DB.batch(
      guests.map((g) =>
        env.DB.prepare("INSERT INTO guests (rsvp_id, name, is_child, meal) VALUES (?, ?, ?, ?)")
          .bind(row.id, g.name, g.child, g.meal)
      )
    );
  } catch (err) {
    // keine halbe Rückmeldung zurücklassen
    await env.DB.prepare("DELETE FROM rsvps WHERE id = ?").bind(row.id).run();
    throw err;
  }

  return json({ ok: true });
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
