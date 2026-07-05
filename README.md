# हिमाल व्यापार — Himal Vyapar (Nepali Monopoly)

A Nepal-themed property trading board game — Dharan, Kathmandu, Jhapa, Pokhara, Manang, Mustang,
Lalitpur, Bhaktapur and more. Built with Next.js so you can deploy it straight to Vercel and play
multiplayer with friends, each from their own home.

## How it works

- One player creates a room and gets a 5-character room code.
- Others open the site, choose "Join room," enter the code + their name.
- The host starts the game once 2–6 players are in.
- The browser polls the server every ~1.5s for the latest game state, so everyone sees moves,
  rent, and turns update live — no login needed.

## ⚠️ Required one-time setup: add a Redis database

Game state (rooms, players, moves) needs to live somewhere **all** players can reach. On Vercel,
every API route runs as its own separate serverless function with its own memory, so it can't
just be kept in a JS variable — one function creating a room and another function trying to
find it would be like two people writing in two different notebooks. This project stores state
in Redis instead (via the `@upstash/redis` package), so every function reads and writes the
same place.

You need to connect a Redis database once, **before your first deploy**:

1. Go to your project on https://vercel.com → the **Storage** tab.
2. Under Marketplace Database Providers, choose **Redis** (via Upstash or Redis Cloud — either
   works) → **Create** / **Install**, pick the free tier, and connect it to this project.
3. Vercel automatically adds the connection details as environment variables to your project
   (no copy-pasting needed) — the code already reads them via `Redis.fromEnv()`.
4. Redeploy (or deploy for the first time) — rooms will now be visible from every device.

If you already deployed without doing this, that's exactly why you're seeing "room not found":
go add the Redis integration above, then redeploy from the Vercel dashboard (Deployments →
"..." → Redeploy).

## Run it locally

```bash
npm install
vercel env pull .env.local   # pulls the Redis credentials from your Vercel project
npm run dev
```

(`vercel env pull` requires the [Vercel CLI](https://vercel.com/docs/cli): `npm i -g vercel`,
then `vercel link` once to connect this folder to your Vercel project.)

Open http://localhost:3000. To test multiplayer locally, open a second browser tab (or
incognito window) and join with the room code shown in the first tab — since state now lives in
Redis, this also works across two separate devices on any network, not just the same WiFi.

## Deploy to Vercel (free)

**Option A — no terminal needed:**
1. Create a new GitHub repo and upload this whole folder to it.
2. Go to https://vercel.com → "Add New Project" → import that GitHub repo.
3. Add the Redis integration described above (Storage tab) — do this before or right after the
   first deploy, then redeploy once it's connected.
4. You'll get a live URL like `himal-vyapar.vercel.app` — send that to friends.

**Option B — with the Vercel CLI:**
```bash
npm i -g vercel
vercel
```
Follow the prompts, then add the Redis integration from the Storage tab and redeploy.

## A note on cost and scale

The free tier of Vercel's Redis Marketplace integrations comfortably covers casual play — each
poll or move is one Redis command, and a full game with a few friends uses a small fraction of
the free daily quota. Rooms auto-expire after 24 hours of inactivity so old games don't pile up.

## Game rules (quick reference)

- Each player starts with Rs 1,500.
- Roll dice, move around the board, buy unowned cities (Rs shown on each tile).
- Land on another player's city → pay rent automatically.
- Own every city in a color group → rent doubles (and you can build ghar/hotel for more).
- Bhagya (Chance) and Samudayik Kosh (Community Chest) tiles draw random cards with local flavor.
- 3 doubles in a row, or the "Jaau Thuna" tile, sends you to jail. Roll a double, pay Rs 50, or
  use a "Get Out of Jail Free" card to get out.
- Last player who isn't bankrupt wins.

## Customizing the board

All cities, prices, rents, and groups live in `lib/board.js` — edit that array to add your own
cities, change prices, or rename anything. Chance/Chest card text lives in `lib/cards.js`.

Enjoy, and Dashain ko shubhakamana! 🪁
