// Sends fake exposures and conversions to the local API, for testing the results page.
// Usage: API_KEY=... node apps/api/scripts/seed-events.mjs

const API_URL = 'http://localhost:3000/api/v1/events';
const API_KEY = process.env.API_KEY;
if (!API_KEY) throw new Error('Set API_KEY first (the staging key from the Environments page)');

const EXPERIMENT_KEY = 'sub-heading';
const VISITORS = 3000;
const BATCH_SIZE = 100; // up to 300 conversions per request, under the API's 500 limit

const VARIANTS = [
  { key: 'control', weight: 70 },
  { key: 'variant-b', weight: 30 },
];

// Conversion chance per goal, per variant
const GOAL_RATES = {
  amount_submitted: { control: 0.1, 'variant-b': 0.13 }, // primary
  amount_selected: { control: 0.3, 'variant-b': 0.32 },
  purchase: { control: 0.04, 'variant-b': 0.045 },
};

const runId = Date.now(); // makes user ids unique per run
const MINUTE = 60_000;

function pickVariant() {
  let roll = Math.random() * 100;
  for (const variant of VARIANTS) {
    if (roll < variant.weight) return variant.key;
    roll -= variant.weight;
  }
  return VARIANTS[VARIANTS.length - 1].key;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function buildVisitor(index) {
  const userId = `seed-${runId}-${index}`;
  const variantKey = pickVariant();
  const exposedAt = Date.now() - randomBetween(10, 120) * MINUTE;

  const exposure = { userId, experimentKey: EXPERIMENT_KEY, variantKey, occurredAt: new Date(exposedAt).toISOString() };

  const conversions = [];
  for (const [goalKey, rates] of Object.entries(GOAL_RATES)) {
    if (Math.random() < rates[variantKey]) {
      conversions.push({
        eventId: crypto.randomUUID(),
        userId,
        goalKey,
        occurredAt: new Date(exposedAt + randomBetween(1, 9) * MINUTE).toISOString(), // after the exposure
      });
    }
  }
  return { exposure, conversions };
}

const totals = { exposures: 0, conversions: 0 };

for (let start = 0; start < VISITORS; start += BATCH_SIZE) {
  const visitors = Array.from({ length: Math.min(BATCH_SIZE, VISITORS - start) }, (_, i) => buildVisitor(start + i));
  const body = {
    exposures: visitors.map((visitor) => visitor.exposure),
    conversions: visitors.flatMap((visitor) => visitor.conversions),
  };

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    console.error(`Batch at ${start} failed: ${response.status}`, await response.text());
    process.exit(1);
  }

  totals.exposures += body.exposures.length;
  totals.conversions += body.conversions.length;
}

console.log(`Sent ${totals.exposures} exposures and ${totals.conversions} conversions for "${EXPERIMENT_KEY}"`);