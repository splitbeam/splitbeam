import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig } from 'vitest/config';

// Locally the test settings come from .env.test.
// In CI there's no such file: the settings come from the CI job instead.
function loadEnvFile(path: string) {
  try {
    return parseEnv(readFileSync(path, 'utf8'));
  } catch {
    return {};
  }
}

export default defineConfig({
  test: {
    environment: 'node',
    env: loadEnvFile('.env.test'),
    fileParallelism: false,
    setupFiles: ['./test/setup.ts'],
  },
});