# SATISFYING WORLD

Telegram-first satisfying arcade game foundation. Client: React + TypeScript + Vite + Phaser + Matter.js. Server: Express + Prisma + PostgreSQL.

## Run locally

1. Node.js 20+ and PostgreSQL are required.
2. Copy `.env.example` to `server/.env`, fill `DATABASE_URL` and a Telegram bot token.
3. `npm install`
4. `npm --workspace server exec prisma migrate dev -- --name init`
5. `npm run dev` (Vite at http://localhost:5173, API at http://localhost:8787).

For browser-only visual iteration, start just the client; Telegram authentication and global data remain unavailable without a bot and configured API.

## Included now

- 104 authored level entries across all 13 requested chapters, with named mechanics/objectives, difficulty and reward metadata.
- Phaser scene backed by Matter.js, pointer interaction, soft-body-like visual response and physics bodies for the initial interaction loop.
- Five-tab mobile UI, local session timer, coin loop, chest/shop/collection demo screens.
- Backend schema for users, verified play sessions, inventory, level claims and Stars payments.
- Telegram `initData` HMAC verification with age limit; server-owned coin awards; idempotent level completion; playtime leaderboard endpoint.
- Telegram Stars invoice-link endpoint for cosmetic SKUs (requires a configured bot token).

## Production requirements before public launch

- The ten supplied TikTok short links could not be fetched by the browsing environment. Supply downloadable clips or screenshots to complete visual-reference matching; current art direction is an original restrained dark-material interpretation, not a claim of frame-accurate recreation.
- The current Phaser scene is a playable mechanics foundation, not 104 individually hand-tuned level implementations. Each mechanic family needs its own verified interaction rules, collision setup, win conditions and QA pass. Level entries are data, not proof every one is production-complete.
- Finish webhook handling for `pre_checkout_query` and `successful_payment`, transactionally dedupe Telegram charge IDs, fulfill cosmetics only after confirmed payment, and add refund/dispute handling. Do not enable real payments until this is completed and tested.
- Add API-backed inventory, chest RNG with published server-side drop tables, daily rewards/quests, anti-cheat session heartbeats, rate limits, leaderboard privacy controls, migrations, tests, monitoring and deployment secrets.
- Connect the client to `/api` and send `Telegram.WebApp.initData` as `X-Telegram-Init-Data`; never trust client-side coins, playtime or payment status.

## Time leaderboard

`GET /api/leaderboard/time?limit=50` ranks verified server-recorded play seconds (all time). Playtime is accumulated from server-created sessions; a production build should add periodic heartbeat checkpoints to prevent loss if a Telegram WebView is closed unexpectedly.
