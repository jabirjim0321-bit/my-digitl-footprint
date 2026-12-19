/**
 * MY DIGITAL FOOTPRINT — Storage reset helper.
 * Dry-run by default. Actually deletes files only with: node reset-storage.mjs --confirm
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in a local .env file.
 * Never publish this file with credentials or paste a service-role key into chat.
 */
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const buckets = [
  'mdf-public-media',
  'mdf-private-media',
  'mdf-bangladesh-media',
  'mdf-travel-explorer-media',
];
const confirmed = process.argv.includes('--confirm');

async function listAll(bucket, prefix = '') {
  const found = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 100, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) throw new Error(`${bucket}/${prefix}: ${error.message}`);
    if (!data?.length) break;
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      // Storage folders have no id; actual objects have an id.
      if (item.id) found.push(path);
      else found.push(...await listAll(bucket, path));
    }
    if (data.length < 100) break;
  }
  return found;
}

for (const bucket of buckets) {
  const { data: bucketInfo, error: bucketError } = await supabase.storage.getBucket(bucket);
  if (bucketError) {
    console.log(`SKIP ${bucket}: ${bucketError.message}`);
    continue;
  }
  const paths = await listAll(bucket);
  console.log(`${confirmed ? 'DELETE' : 'DRY RUN'} ${bucket}: ${paths.length} file(s)`);
  if (!confirmed || !paths.length) continue;
  for (let i = 0; i < paths.length; i += 100) {
    const batch = paths.slice(i, i + 100);
    const { error } = await supabase.storage.from(bucket).remove(batch);
    if (error) throw new Error(`${bucket}: ${error.message}`);
  }
  console.log(`CLEARED ${bucket}`);
}
if (!confirmed) console.log('\nNo files were deleted. Review the counts, then run with --confirm to delete.');
else console.log('\nStorage reset finished.');
