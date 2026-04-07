<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/73605306-19f8-4623-99c4-20aabfcf4692

## Run Locally

**Prerequisites:** Node.js, Docker (recommended) or local PostgreSQL


1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env.local` and set:
   - `DATABASE_URL` (PostgreSQL connection string)
   - `PORT` (API server port, default `3001`)
   - `RAPIDAPI_KEY` (used by backend to fetch external trending football news)
   - `RAPIDAPI_HOST` (optional, default `free-api-live-football-data.p.rapidapi.com`)
   - `RAPIDAPI_NEWS_PATH` (optional, default `/football-get-trendingnews`)
   - `VITE_API_URL` (frontend API target, default `http://localhost:3001`)
3. Start PostgreSQL:
   - Docker: `docker compose up -d postgres`
   - Check status: `docker compose ps`
4. Start the PostgreSQL API server:
   `npm run server`
5. Run the app:
   `npm run dev`

## Database

When `npm run server` starts, it automatically creates the required tables:
- `news_items`
- `ad_banners`

No manual migration step is required for local development.

### Docker database commands

- Start DB: `docker compose up -d postgres`
- Stop DB: `docker compose stop postgres`
- Reset DB (delete data): `docker compose down -v`
- Open psql in container:
  `docker compose exec postgres psql -U postgres -d ballhub`

## News API integration

- External trending news is fetched on the server from RapidAPI and merged with local PostgreSQL news.
- The RapidAPI key stays in server environment variables and is never sent to the browser.
- If RapidAPI is unavailable, the app still serves local news from PostgreSQL.
