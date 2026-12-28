CREATE TABLE IF NOT EXISTS rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  attending INTEGER NOT NULL,      -- 1 = ja, 0 = nein
  vegetarian INTEGER,              -- 1 = ja, 0 = nein, NULL wenn nicht dabei
  message TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
