#!/usr/bin/env node
/**
 * 看板・記念碑スポット（facilityType: "marker"）の一括SQLite投入スクリプト
 *
 * 使い方:
 *   node scripts/import-markers-to-sqlite.mjs --input markers.json [--db /var/lib/jomon-portal/jomon.db] [--dry-run]
 *
 * 入力JSONフォーマット（配列）:
 *   [{ "name": "〇〇遺跡", "region": "Kanto", "prefecture": "千葉県", "address": "...", "lat": 35.6, "lng": 140.1, "copy": "...", "description": "...", "url": "...", "tags": ["貝塚"] }]
 */
import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const inIdx = args.indexOf('--input');
if (inIdx < 0 || !args[inIdx + 1]) {
  console.error('Usage: node scripts/import-markers-to-sqlite.mjs --input <markers.json> [--db <path>] [--dry-run]');
  process.exit(1);
}
const inputPath = args[inIdx + 1];
const dbIdx = args.indexOf('--db');
const dbPath =
  dbIdx >= 0 && args[dbIdx + 1]
    ? args[dbIdx + 1]
    : process.env.JOMON_DB_PATH ||
      (fs.existsSync('/var/lib/jomon-portal')
        ? '/var/lib/jomon-portal/jomon.db'
        : path.join(process.cwd(), 'data', 'jomon.db'));

const items = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
if (!Array.isArray(items)) {
  console.error('Input JSON must be an array');
  process.exit(1);
}

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

const existingNames = new Set(
  db.prepare('SELECT name, prefecture FROM facilities').all().map((r) => `${r.prefecture}::${r.name}`)
);
const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM facilities').get().m;
const existingMarkerIds = db
  .prepare("SELECT id FROM facilities WHERE id LIKE 'm%'")
  .all()
  .map((r) => parseInt(r.id.slice(1), 10))
  .filter((n) => Number.isFinite(n));
let nextMarkerNum = existingMarkerIds.length ? Math.max(...existingMarkerIds) + 1 : 1;

const toInsert = [];
let skippedDup = 0;

for (const item of items) {
  const key = `${item.prefecture}::${item.name}`;
  if (existingNames.has(key)) {
    skippedDup++;
    continue;
  }
  existingNames.add(key);
  const id = item.id || `m${String(nextMarkerNum++).padStart(4, '0')}`;
  toInsert.push({ ...item, id, facilityType: 'marker' });
}

console.log(`[import-markers] Input: ${items.length}, New: ${toInsert.length}, Skipped duplicates: ${skippedDup}`);

if (dryRun) {
  console.log('[import-markers] Dry run — no changes written.');
  db.close();
  process.exit(0);
}

const now = new Date().toISOString();
const insFac = db.prepare(`
  INSERT INTO facilities (
    id, sort_order, name, region, prefecture, facility_type, status,
    address, lat, lng, hours, closed, copy, description, url, thumbnail,
    access_train, access_bus, access_car, access_rank, extra_json, updated_at
  ) VALUES (
    @id, @sort_order, @name, @region, @prefecture, 'marker', 'open',
    @address, @lat, @lng, @hours, @closed, @copy, @description, @url, @thumbnail,
    @access_train, @access_bus, @access_car, @access_rank, '{}', @updated_at
  )
`);
const insTag = db.prepare(
  'INSERT OR IGNORE INTO facility_tags (facility_id, tag, sort_order) VALUES (?, ?, ?)'
);

const tx = db.transaction((rows) => {
  rows.forEach((f, idx) => {
    insFac.run({
      id: f.id,
      sort_order: maxSort + 1 + idx,
      name: f.name,
      region: f.region || '',
      prefecture: f.prefecture || '',
      address: f.address || '',
      lat: f.lat ?? null,
      lng: f.lng ?? null,
      hours: f.hours || '常時見学自由（屋外案内板・史跡）',
      closed: f.closed || '無休',
      copy: (f.copy || '').slice(0, 20),
      description: f.description || '',
      url: f.url || '',
      thumbnail: f.thumbnail || '/images/survivor-icons/generic_village_plaza.png',
      access_train: f.access?.train || '',
      access_bus: f.access?.bus || '',
      access_car: f.access?.car || '',
      access_rank: f.access?.rank || 'C',
      updated_at: now,
    });
    const tags = Array.isArray(f.tags) ? f.tags : ['入館無料'];
    tags.forEach((t, tIdx) => insTag.run(f.id, t, tIdx));
  });
});

tx(toInsert);
const totalAfter = db.prepare('SELECT COUNT(*) as c FROM facilities').get().c;
db.close();
console.log(`[import-markers] ✅ Imported ${toInsert.length} markers. Total facilities in DB: ${totalAfter}`);
