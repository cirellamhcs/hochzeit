-- Mehrere Personen pro Rückmeldung, Essensauswahl pro Person
CREATE TABLE IF NOT EXISTS guests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rsvp_id INTEGER NOT NULL REFERENCES rsvps(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_child INTEGER NOT NULL DEFAULT 0,
  meal TEXT CHECK (meal IN ('fleisch', 'fisch', 'vegetarisch', 'nichts'))  -- NULL bei Absage
);
CREATE INDEX IF NOT EXISTS idx_guests_rsvp ON guests(rsvp_id);
