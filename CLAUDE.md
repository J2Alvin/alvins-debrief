# Alvin's Debrief

AI-curated daily news site. A cron job pulls RSS feeds, Gemini filters them to 15–20 top stories, and Next.js renders the result from a static JSON file.

## Stack
- Next.js 14 (App Router), React 18, TypeScript, Tailwind 3
- `@google/generative-ai` (Gemini) for curation, `rss-parser` for feeds
- No database. `data/news.json` is the single source of truth.

## Commands
- `npm run dev` / `npm run build` / `npm start`
- `npm run cron` runs `scripts/run-cron.ts` (needs `GEMINI_API_KEY` in env)

## Layout
- `app/page.tsx`: server component, reads `data/news.json` via `fs` at render time
- `app/layout.tsx`, `app/globals.css`: shell and global styles; `layout.tsx` also loads Google Analytics (GA4 ID `G-D6MHKET13E`) via `next/script`
- `app/icon.svg`: site favicon (Next.js auto-detects it; replace the file to change it)
- `config/feeds.ts`: RSS feed URLs (`FEEDS` array); `config/markets.ts`: ticker instruments (symbol, icon, prefix)
- `app/MarketTicker.tsx`: market ticker items (server component); `app/TickerScroller.tsx` (client) handles auto-scroll, swipe, wheel and pause
- `scripts/run-cron.ts`: fetch feeds + market quotes, prompt Gemini, write `data/news.json`
- `.github/workflows/cron.yml`: runs the cron every 6 hours and auto-commits `data/news.json`

## Data contract (`data/news.json`)
- Top level: `lastUpdated`, `markets` (quotes: `name`, `level`, `change`, `changePct`), `articles` (15–20)
- `markets` is fetched in code by `scripts/markets.ts` (Yahoo Finance, no key), never by Gemini; instruments listed in `config/markets.ts`. Icons/prefixes are presentation, read from that config by `app/MarketTicker.tsx` at render time (matched by `name`; only configured instruments are shown). If every fetch fails, the previous `markets` is kept.
- Article: `headline`, `brief`, `category`, `sourceUrl`, `dateLocation` (no image field; covers are resolved in the page)
- Categories: technology, finance, politics, business, sports, health, world, general (max 2 stories per category)
- If you change this shape, update both `scripts/run-cron.ts` (prompt and output) and `app/page.tsx` (rendering)

## Conventions
- Keep the editorial look: Tailwind theme colors `background`, `foreground`, `muted`, `accent` (#CC0000); fonts serif (Playfair Display), body (Lora), sans (Inter), mono (JetBrains Mono)
- Covers are local: `public/category-images/<category>_<1-3>.webp` (3 per category). `getCoverImage()` in `app/page.tsx` picks one by category + headline hash. No external image fetching. Keep each cover ≤900px wide and under ~250 KB (WebP, quality ~72); oversized images wrecked mobile LCP before. Keep the grayscale/hover-sepia classes on the `<img>`.
- Header bar under the title shows a single centered line, "LAST REFRESHED TIME: <lastUpdated in IST>". Keep it to that one line.
- Prefer server components; add `"use client"` only when needed

## Do not
- Hand-edit `data/news.json`. The bot overwrites it every 6 hours.
- Commit secrets. `GEMINI_API_KEY` lives in GitHub Actions secrets only.
- Change word limits in the Gemini prompt (headline ≤10 words, brief ≤70) without checking the layout.
