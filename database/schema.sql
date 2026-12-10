-- BALL ARENA: PostgreSQL / Supabase Schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS players (
  telegram_id BIGINT PRIMARY KEY,
  username TEXT,
  first_name TEXT NOT NULL DEFAULT 'Игрок',
  avatar_url TEXT,
  coins INTEGER NOT NULL DEFAULT 300 CHECK (coins >= 0),
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  rating INTEGER NOT NULL DEFAULT 1000,
  selected_ball_id TEXT NOT NULL DEFAULT 'steel_guard',
  is_banned BOOLEAN NOT NULL DEFAULT FALSE,
  last_daily_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS unlocked_balls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL REFERENCES players(telegram_id) ON DELETE CASCADE,
  ball_id TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (telegram_id, ball_id)
);

CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mode TEXT NOT NULL CHECK (mode IN ('pvp', 'bot')),
  player1_id BIGINT NOT NULL REFERENCES players(telegram_id),
  player2_id BIGINT REFERENCES players(telegram_id),
  player1_ball_id TEXT NOT NULL,
  player2_ball_id TEXT NOT NULL,
  winner_id BIGINT,
  p1_reward INTEGER NOT NULL DEFAULT 0,
  p2_reward INTEGER NOT NULL DEFAULT 0,
  reward_claimed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS coin_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL REFERENCES players(telegram_id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL,
  match_id UUID REFERENCES matches(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_unlocked_balls_tg ON unlocked_balls(telegram_id);
CREATE INDEX IF NOT EXISTS idx_coin_tx_tg ON coin_transactions(telegram_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_matches_p1 ON matches(player1_id, created_at DESC);
