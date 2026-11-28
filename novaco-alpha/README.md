# NOVACO Alpha

A premium creator monetization dashboard prototype built with Next.js, React, TypeScript, Tailwind-ready CSS, Recharts and Lucide icons.

## Included in this Alpha
- Dashboard overview with sample revenue, clicks, conversions and audience metrics
- Audience Intelligence with sample demographics, interests and content signals
- Product Discovery with search and add-to-affiliate-manager interactions
- Affiliate Manager with manual link creation
- Analytics with platform revenue breakdown
- AI Assistant conversation UI (sample responses, not connected to a live model)
- Integrations directory for Instagram, TikTok, YouTube, Twitch and affiliate networks
- Settings page
- Responsive sidebar/navigation and mobile layout

## Important prototype limitations
All creator metrics, product recommendations, connected-account indicators and affiliate performance shown are illustrative sample data. No social platform OAuth, affiliate network API, live AI, persistent database, or real click/conversion attribution is connected yet. The manual link form currently stores entries in client-side React state for the current session only.

## Requirements
- Node.js 18.17+ (Node 20 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Then open http://localhost:3000

## Build for production
```bash
npm run build
npm start
```

## Suggested next engineering milestone
1. Create a Supabase project and database migrations.
2. Add Supabase Auth and row-level security.
3. Persist creator profile, products and affiliate links.
4. Implement secure OAuth integrations one platform at a time.
5. Add server-side API routes and background sync jobs.
6. Connect OpenAI API for grounded audience summaries and recommendations.
7. Integrate affiliate providers and conversion reporting.

## Environment variables (future)
Do not commit secrets. Add a `.env.local` file when backend integrations are implemented.
Example future variables:
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
META_APP_ID=
META_APP_SECRET=
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
TWITCH_CLIENT_ID=
TWITCH_CLIENT_SECRET=
```


## Backend foundation
See `IMPLEMENTATION-NOTES.md` for Supabase setup, and run `supabase/schema.sql` in your project's SQL Editor. The dashboard remains sample-driven in this milestone; public creator storefronts and authentication scaffolding are now included.
