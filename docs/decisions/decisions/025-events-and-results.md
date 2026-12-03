# 025. Events and results

## Context
v1 could assign visitors but never say which variant won. The SDK already sent exposures and conversions to `/api/v1/events`, which returned 404. We needed to store events and turn them into per-variant results for the stats engine.

## Options
- One events table, or separate tables for exposures and conversions
- Count from raw events on every request, or keep running totals
- Accept any event name, or only names defined in the dashboard
- Count every purchase, or each converting user once

## Decision

**Tables (migrations 006–008)**

| Table | Holds | Notes |
| --- | --- | --- |
| `goals` | Event names a project can track (`purchase`, `signup`) | Key fixed after creation, name editable |
| `experiment_goals` | Which goals an experiment measures | Exactly one primary; draft only |
| `exposures` | Who saw which variant, first time | `UNIQUE (experiment_id, user_id)` |
| `conversions` | Every goal event, raw | `UNIQUE (environment_id, event_id)` |

**Ingestion (`POST /api/v1/events`)**
- Authenticated by API key, rate-limited per key (3000 requests/minute)
- Up to 500 exposures and 500 conversions per request; the SDK splits larger queues
- Only `running`, non-archived experiments accept exposures
- Invalid events (unknown experiment, variant or goal, bad time) are skipped; the rest of the batch is stored
- `occurredAt` in the future → replaced by the server's time. Older than 24 hours → rejected
- Exposures keep the earliest time: `ON CONFLICT ... DO UPDATE ... WHERE EXCLUDED.occurred_at < exposures.occurred_at`
- Conversions carry an `eventId` from the SDK; a repeat is skipped with `ON CONFLICT DO NOTHING`
- Response: accepted and rejected counts only

**Results (`GET /experiments/:id/results`)**
- Measured on the primary goal
- A conversion counts only if it happened at or after the user's first exposure, in the same environment
- Each user counts once (`EXISTS`), however many times they converted
- Counted from raw events on every request, then compared with the control by the two-proportion z-test

**Starting an experiment**
- `draft → running` requires a primary goal. `stopped → running` doesn't, so experiments created before goals existed can still be restarted

## Why
- Raw events are the source of truth: duplicates can be detected and results recomputed with new rules. Running totals can be added later and rebuilt from raw events
- Separate tables because exposures and conversions have different columns and different uniqueness rules
- Defined goals only: a typo in the customer's code becomes a visible rejected event, not a silent new metric
- Goal keys can't change because they're a contract with the customer's code
- Unique converters because the stats engine compares rates. Averages and revenue can be added later; `value` is already stored
- A purchase before the first exposure can't have been caused by the variant, so it would only add noise
- One primary goal: testing several primaries makes a false "winner" more likely by chance. Statsig and GrowthBook allow several; this is a deliberate simplification
- Exposures aren't append-only (`UPDATE` granted): out-of-order batches would otherwise store a too-late first exposure and silently drop real conversions
- `eventId` unique per environment, not globally, so one customer's buggy IDs can't block another customer's events, and staging can't block production
- Time limits: a future time is certainly wrong, so it's corrected; an old time is kept, because replacing it could reorder events and change results
- Skipping invalid events instead of rejecting the batch: the SDK never reads the response, so a 400 would silently lose every valid event in it

## Known limits
- Events arriving after an experiment is stopped are dropped
- Unknown event names aren't recorded anywhere yet, so customers can't see their typos
- Rate-limit counts live in memory: reset on deploy, not shared across instances
- Results are computed on every request; very large experiments will need indexes reviewed or precomputed totals

## Verified
Locally and in production: valid events stored, unknown keys and old times rejected, future times corrected, a repeated `eventId` stored once. The SDK demo's 10 visitors and 5 conversions appear exactly in the results; a conversion without an exposure isn't counted.