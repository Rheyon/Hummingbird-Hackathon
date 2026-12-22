// JEEVAN JSON to Supabase Migration Script
// Run with: npx tsx scripts/migrate.ts
// Requires: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment
//
// SAFETY FEATURES:
// - Detects existing IDs before importing (prevents duplicate imports)
// - Uses ON CONFLICT DO NOTHING (safe re-runs, no data loss)
// - Reports partial failures clearly (inserted/skipped/errors)
// - Preserves original JSON file (never modified or deleted)
// - Provides documented recovery procedure (see RECOVERY.md)
//
// RECOVERY PROCEDURE:
// 1. If migration fails partially: Re-run the script. It will skip already-imported IDs.
// 2. If you need to start fresh: TRUNCATE incidents; then re-run.
// 3. Original data always preserved at: data/incidents.json

import { config } from 'dotenv';
import { resolve } from 'path';
import fs from 'fs';

// Load environment variables
config({ path: resolve(process.cwd(), '.env.local') });
config({ path: resolve(process.cwd(), '.env') });

import { Incident } from '@/types';
import { batchInsertIncidents } from '../src/lib/supabase/data-access';

// Load incidents from JSON file
const INCIDENTS_FILE = resolve(process.cwd(), 'data', 'incidents.json');

function loadIncidentsFromFile(): Incident[] {
  try {
    if (fs.existsSync(INCIDENTS_FILE)) {
      const data = fs.readFileSync(INCIDENTS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        console.log(`Loaded ${parsed.length} incidents from ${INCIDENTS_FILE}`);
        return parsed;
      }
    }
    console.log('No incidents file found or empty, nothing to migrate');
    return [];
  } catch (error) {
    console.error('Failed to load incidents from file:', error);
    return [];
  }
}

async function migrate() {
  console.log('Starting JEEVAN migration to Supabase...');
  console.log('=====================================');

  // Check environment
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('ERROR: Missing required environment variables:');
    console.error('  NEXT_PUBLIC_SUPABASE_URL');
    console.error('  SUPABASE_SERVICE_ROLE_KEY');
    console.error('\nPlease set these in .env.local or .env file');
    process.exit(1);
  }

  console.log(`Supabase URL: ${supabaseUrl}`);
  console.log('');

  // Load incidents
  const incidents = loadIncidentsFromFile();

  if (incidents.length === 0) {
    console.log('No incidents to migrate. Exiting.');
    return;
  }

  console.log(`Migrating ${incidents.length} incidents...`);
  console.log('');

  // Perform batch insert (with duplicate detection and ON CONFLICT handling)
  const result = await batchInsertIncidents(incidents);

  console.log('');
  console.log('Migration complete!');
  console.log('==================');
  console.log(`Successfully inserted: ${result.inserted} incidents`);
  console.log(`Skipped (already exist): ${result.skipped} incidents`);

  if (result.errors.length > 0) {
    console.log(`Errors (${result.errors.length}):`);
    result.errors.forEach((err, i) => console.log(`  ${i + 1}. ${err}`));
    console.log('');
    console.log('PARTIAL FAILURE: Some batches failed. See errors above.');
    console.log('RECOVERY: Fix the issue and re-run. Already-imported incidents will be skipped.');
    process.exit(1);
  } else {
    console.log('All incidents migrated successfully!');
    console.log('');
    console.log('NOTE: Original JSON file preserved at data/incidents.json');
  }
}

// Run migration
migrate().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});