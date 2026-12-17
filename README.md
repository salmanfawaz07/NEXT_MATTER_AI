# NEXT_MATTER_AI

**Every Material Has a Next.**

AI-Powered Material Intelligence platform — hackathon build.

## Design source of truth
- Official PPT (EVERY.pdf)
- Accent color: `#80980A`
- Deep navy backgrounds, editorial serif (Playfair Display), clean sans (Inter)

## Core workflow (P0 — functional)

1. Cinematic landing (PPT narrative)
2. Sign up / Sign in (session-based)
3. Discover Material → upload image + optional description
4. AI analysis → structured Material Intelligence
5. Confirm → Next Life Engine suggestions
6. Find Matches → deterministic scoring engine with explanations
7. Send Offer → persisted + lifecycle update
8. Material Passport with timeline
9. Impact metrics derived from real records

## Limitations (explicit)

| Component | Status | Note |
|-----------|--------|------|
| Authentication | Working | Signed session cookies; local JSON user storage in development and Supabase Postgres in production. |
| Database | Working (demo) | JSON file persistence in `/data`. Schema ready for Supabase Postgres. |
| Multimodal AI | Server-side OpenRouter | Live path uses OpenRouter vision when `OPENROUTER_API_KEY` is set. Without the key, the API reports that AI analysis is not configured. |
| Network registry | Local Telangana data | Network search uses checked-in records, with official source links where available. No Google Maps key is required. |
| Image storage | Demo | Data URLs stored. Production should use Supabase Storage. |

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000
From another device on the same network, open the `Network` URL printed by `npm run dev`. The development server allows the current network hostname `17.17.12.137`; update `allowedDevOrigins` in `next.config.ts` if that address changes. Use this only on a trusted network, not as a public deployment.

## Environment variables

Create `.env.local`:

```
OPENROUTER_API_KEY=
SESSION_SECRET= # At least 32 random characters
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Without `OPENROUTER_API_KEY`, material analysis returns a clear configuration error and does not invent AI results. Create an OpenRouter API key, set `OPENROUTER_API_KEY` in `.env.local` for local development and in the deployment environment for production. Image analysis uses OpenRouter's free `nvidia/nemotron-3.5-super-vl:free` vision model; free-tier availability and rate limits are controlled by OpenRouter.
For local development, authentication uses `data/users.json` and a development-only session secret. Production requires a Supabase project: run [`supabase/schema.sql`](./supabase/schema.sql), then set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and a random `SESSION_SECRET` of at least 32 characters in the Vercel project settings. Keep the service-role key server-only; never expose it with a `NEXT_PUBLIC_` prefix.
After adding `OPENROUTER_API_KEY`, restart `npm run dev`; `.env.local.example` is only a template and is never loaded by Next.js. Keep the key server-only and do not add a `NEXT_PUBLIC_` prefix.

## Demo script (3 min)

1. Landing: "Every material has a next."
2. ENTER NEXTMATTER → Sign up
3. Discover Material → upload photo (or describe "120 wooden pallets")
4. AI UNDERSTAND → review intelligence cards
5. Confirm → WHAT COULD THIS BECOME?
6. FIND MATCHES → Match at Scale with % + explanations
7. SEND OFFER → status updates
8. Open Passport → timeline
9. Impact → metrics moved

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind v4
- Deterministic matching engine (weighted scoring 35/20/15/15/10/5)
- Zod validation for AI output
- Lucide icons

## Structure

```
src/
  app/           # routes + API
  components/    # Navbar
  lib/           # db, auth, matching, utils, seed
  services/      # AI
  types/         # shared types
data/            # seeded orgs + live records
```
