import pg from 'pg';
import { afterAll, beforeEach } from 'vitest';
import { pool } from '../src/db.ts';

// The owner can empty every table; app_user can't (least privilege).
const admin = new pg.Pool({ connectionString: process.env.MIGRATION_DATABASE_URL });

beforeEach(async () => {
  await admin.query('TRUNCATE users, projects RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await admin.end();
  await pool.end();
});