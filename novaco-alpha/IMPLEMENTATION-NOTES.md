# NOVACO Alpha — backend foundation

This update adds the first Supabase integration layer while preserving the original dashboard prototype.

## Added
- Supabase browser and server clients.
- Auth middleware for session refresh.
- `/login` signup/sign-in screen.
- `/auth/callback` email confirmation handler.
- `/{username}` public storefront backed by Supabase.
- `/api/out/{productId}` tracked outbound redirect endpoint.
- Initial database schema with Row Level Security in `supabase/schema.sql`.
- `.env.example`.

## Setup
1. Create a Supabase project.
2. In Supabase → SQL Editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Supabase Project Settings → API.
5. In Supabase Auth → URL Configuration, set the Site URL to your local app URL during development (for example `http://localhost:3000`) and add `http://localhost:3000/auth/callback` as an allowed redirect URL.
6. Run `npm install` and `npm run dev`.

## Current scope / limitations
- The original dashboard is still a prototype and is not yet wired to the database.
- Signup creates a starter profile automatically; username editing and profile settings are a next step.
- The public storefront reads published products from Supabase.
- Product click events are recorded by the redirect route. Purchase/conversion attribution is not implemented.
- Social platform OAuth, affiliate-network integrations, AI calls, image upload UI, product CRUD UI, and deployment are not yet connected.
- Do not add a Supabase service-role key to browser code. This milestone uses the public anon/publishable key plus RLS.
- Before production, add rate limiting, robust URL validation/allowlisting, privacy-safe analytics, error monitoring, and stronger redirect failure handling.
