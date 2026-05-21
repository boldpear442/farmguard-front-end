# PalmGuardAI

AI-powered bilingual (Arabic/English) web app for date palm disease detection with image upload and agronomic feature analysis.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxy at `/api`)
- `pnpm --filter @workspace/palm-guard-ai run dev` — run the frontend dev server
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed:diseases` — seed 7 disease records into the DB
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, wouter, TanStack Query, shadcn/ui, framer-motion, next-themes
- API: Express 5
- DB: PostgreSQL + Drizzle ORM (tables: users, diseases, detections)
- Auth: JWT (stored in localStorage as `palmguard_token`), bcryptjs
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/api-zod/src/generated/` — Generated Zod schemas (from codegen)
- `lib/api-client-react/src/` — Generated React Query hooks + custom-fetch utility
- `lib/db/src/schema/` — Drizzle schema: `users.ts`, `diseases.ts`, `detections.ts`
- `artifacts/api-server/src/routes/` — Express route handlers (auth, detect, diseases, history)
- `artifacts/api-server/src/lib/` — auth.ts (JWT/bcrypt), models.ts (ML model proxy), logger.ts
- `artifacts/palm-guard-ai/src/pages/` — All 9 pages
- `artifacts/palm-guard-ai/src/hooks/` — use-auth.tsx, use-translation.tsx, use-mobile.tsx
- `artifacts/palm-guard-ai/src/components/` — Navbar, Layout, ThemeProvider + shadcn/ui

## Architecture decisions

- Bilingual (EN/AR) via TranslationContext with `t(key)` helper; RTL layout set on `<html dir>` when Arabic
- Three theme modes (light/dark/high-contrast) via next-themes with class strategy; `hc` class for high-contrast
- ML models called via `IMAGE_MODEL_URL` / `FEATURE_MODEL_URL` env vars; mock results returned when not set
- JWT auth — token stored in localStorage, passed via `setAuthTokenGetter` in the API client fetch layer
- OpenAPI-first: all types and hooks are generated from `openapi.yaml`, never written by hand

## Product

- **Image Detection**: Upload palm frond photo → AI returns disease name, confidence %, urgency level, recommendations + treatment steps
- **Feature Detection**: Fill 15-field agronomic form (moisture, pH, frond count, etc.) → AI diagnosis
- **Disease Guide**: Browse/search 7 seeded diseases with bilingual symptoms, treatment, and prevention
- **History**: Full detection history per user with detail view
- **Dashboard**: Stats overview (total, image, feature detections + disease breakdown)
- Supports 3 palm varieties: Swessy, Barhi, Medjool

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After adding/changing schema files in `lib/db/src/schema/`, run `pnpm run typecheck:libs` to rebuild declarations before typechecking api-server
- After schema changes, run `pnpm --filter @workspace/db run push` to apply to DB
- Disease data must be seeded via `pnpm --filter @workspace/scripts run seed:diseases`
- `IMAGE_MODEL_URL` and `FEATURE_MODEL_URL` env vars are optional; mock results returned when absent
- Do NOT run `pnpm dev` at workspace root — use workflow restart or per-package commands

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
