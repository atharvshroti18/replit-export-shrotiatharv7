# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Product

Health Plate is a React/Vite web app for corporate health and diet planning. Users choose an occupational category, work hours, stress count, and food preference instead of manually entering nutrition targets. The app calculates suggested energy, protein, fiber, hydration, vitamin focus, and mineral focus, then recommends a practical Indian workday diet plan from local recipe data. It also includes daily wellness tracking for water, steps, sleep, mood, and notes.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend app**: React + Vite (`artifacts/health-plate`)

## Health Plate Notes

- Health Plate uses a shared React context in `artifacts/health-plate/src/hooks/useHealthData.ts` so the setup form, summary cards, diet plan, and wellness tracker all read and update the same live data store.
- Profile, calculated nutrition goals, last generated timestamp, and daily wellness values persist in localStorage.
- The corporate diet plan display is always visible and refreshes from the current selected profile when the user presses Generate Diet Plan.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/health-plate run dev` — run the Health Plate web app locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
