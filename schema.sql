CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY, code_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL, last_seen INTEGER,
  state_json TEXT, revision INTEGER NOT NULL DEFAULT 0, updated_at INTEGER
);
CREATE TABLE IF NOT EXISTS daily_activity (
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  day TEXT NOT NULL, PRIMARY KEY (player_id,day)
);
CREATE INDEX IF NOT EXISTS idx_players_seen ON players(last_seen);
CREATE INDEX IF NOT EXISTS idx_daily_day ON daily_activity(day);
