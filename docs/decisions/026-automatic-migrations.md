# 026. Migrations run automatically on deploy

## Context
Migrations were run by hand through a Railway tunnel before each merge. That step was easy to forget, and running it in the wrong order could deploy code that expects tables that don't exist yet.

## Options
- Keep running migrations by hand
- A GitHub Actions job that migrates production, then triggers the deploy
- Railway's pre-deploy command, inside the deploy itself

## Decision
Railway's pre-deploy command runs `npm run migrate` in the new image, before the new version starts. The API service has a `MIGRATION_DATABASE_URL` variable referencing the database service's owner URL, over the private network.

## Why
- Migrations can't be forgotten or run in the wrong order: they're part of every deploy
- If a migration fails, the deploy stops and the old version keeps running
- It runs inside Railway's private network, so the database stays without a public address (023)
- GitHub Actions would need the database to be reachable from outside, and would need Railway's automatic deploys turned off, so a lot more moving parts for the same result

## Trade-off
The API service now holds the owner URL. The app code never reads it (`config.ts` only validates `DATABASE_URL`), but if the app were compromised, the owner credentials would be in its environment. This partly weakens 018. Accepted for simplicity; revisit if the API ever handles third-party code or gets more services.

## Rules from now on
- Every migration must work with the previous version of the code, since the old version keeps running while the new schema is applied (expand/contract): add first, remove later
- CI runs all migrations on a fresh database before merge; production runs them on real data during deploy

## Verified
Migration 009 (table comments) was applied by the pre-deploy step on merge, before the new version started.