# Cinelog

A Letterboxd-style movie app: search films, see TMDB + community ratings, log a diary, write reviews,
keep a watchlist, build lists, follow people and ask AI for recommendations.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Firebase (Auth + Firestore) · TMDB · OMDb (optional) · Claude API (optional)

## Setup

```bash
npm install
cp .env.local.example .env.local   # fill in the keys
npm run dev                        # http://localhost:3000
```

1. **TMDB** - create a free key at themoviedb.org/settings/api and set `TMDB_API_KEY`.
2. **Firebase** - create a project, enable **Authentication > Google**, create a **Firestore** database, register a web app and copy the config into the `NEXT_PUBLIC_FIREBASE_*` values.
3. **Firestore rules** - paste `firestore.rules` in Firebase console > Firestore > Rules and publish.
4. **OMDb** (optional) - `OMDB_API_KEY` adds IMDb + Rotten Tomatoes scores.
5. **Ask AI** (optional) - `ANTHROPIC_API_KEY` enables the `/ai` page.

No composite Firestore indexes are needed.

## Routes

| Route | What |
|---|---|
| `/` | Poster fan, diary, featured review, trending/popular/top rated/now playing |
| `/search?q=` | Search results (debounced suggestions in the top bar) |
| `/movie/[id]` | Details, TMDB/IMDb/RT + community rating, trailer, cast, where to watch, reviews, similar |
| `/genre/[id]` | Browse by genre with sorting |
| `/diary` `/watchlist` `/lists` `/lists/[id]` | Your data |
| `/user/[username]` | Public profile: stats, rating chart, top 4, follow |
| `/ai` | Describe a mood, get film suggestions |

TMDB keys stay on the server: the browser only calls `/api/tmdb/*` (a whitelisted proxy).

## Deploy

Push to GitHub, import in Vercel, add the same env vars, and add your Vercel domain under
Firebase > Authentication > Settings > Authorized domains.
