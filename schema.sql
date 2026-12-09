create table if not exists players (
 telegram_id bigint primary key, username text, display_name text not null,
 coins integer not null default 500 check(coins>=0), wins integer not null default 0,
 losses integer not null default 0, rating integer not null default 1000,
 selected_ball integer not null default 1, created_at timestamptz default now()
);
create table if not exists player_balls (
 telegram_id bigint references players(telegram_id) on delete cascade,
 ball_id integer not null check(ball_id between 1 and 25),
 acquired_at timestamptz default now(), primary key(telegram_id,ball_id)
);
create table if not exists matches (
 id uuid primary key, player_a bigint references players(telegram_id),
 player_b bigint references players(telegram_id), winner bigint,
 mode text not null check(mode in ('pvp','bot')), result jsonb not null,
 created_at timestamptz default now()
);
create table if not exists coin_ledger (
 id bigserial primary key, telegram_id bigint references players(telegram_id),
 match_id uuid references matches(id), amount integer not null, reason text not null,
 created_at timestamptz default now(), unique(match_id,telegram_id)
);
