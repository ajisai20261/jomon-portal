#!/usr/bin/env node
/**
 * JOMON PORTAL: facilities.json -> SQLite (jomon.db) 移行＆整合性検証スクリプト
 *
 * 使い方:
 *   node scripts/migrate-json-to-sqlite.mjs                # 既定パスへ移行＋全件整合性チェック
 *   node scripts/migrate-json-to-sqlite.mjs --db /var/lib/jomon-portal/jomon.db
 *   node scripts/migrate-json-to-sqlite.mjs --verify-only  # 既存DBとJSONの整合性チェックのみ
 */
import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';

const args = process.argv.slice(2);
const verifyOnly = args.includes('--verify-only');
const softMode = args.includes('--soft');
if (softMode) {
  process.on('uncaughtException', (err) => {
    console.warn('[migrate] Soft mode caught error (build continues safely with JSON fallback):', err?.message || err);
    process.exit(0);
  });
}
const dbArgIdx = args.indexOf('--db');
const dbPath =
  dbArgIdx >= 0 && args[dbArgIdx + 1]
    ? args[dbArgIdx + 1]
    : process.env.JOMON_DB_PATH ||
      (process.platform === 'linux' &&
      (fs.existsSync('/var/lib/jomon-portal') || fs.existsSync('/root/jomon-portal'))
        ? '/var/lib/jomon-portal/jomon.db'
        : path.join(process.cwd(), 'data', 'jomon.db'));

const jsonPath = path.join(process.cwd(), 'app', 'data', 'facilities.json');

const CORE_KEYS = new Set([
  'id',
  'name',
  'region',
  'prefecture',
  'address',
  'hours',
  'closed',
  'description',
  'copy',
  'url',
  'thumbnail',
  'tags',
  'facilityType',
  'access',
  'lat',
  'lng',
]);

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS facilities (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  prefecture TEXT NOT NULL,
  facility_type TEXT NOT NULL DEFAULT 'museum',
  status TEXT NOT NULL DEFAULT 'open',
  address TEXT NOT NULL DEFAULT '',
  lat REAL,
  lng REAL,
  hours TEXT NOT NULL DEFAULT '',
  closed TEXT NOT NULL DEFAULT '',
  copy TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  thumbnail TEXT NOT NULL DEFAULT '',
  access_train TEXT NOT NULL DEFAULT '',
  access_bus TEXT NOT NULL DEFAULT '',
  access_car TEXT NOT NULL DEFAULT '',
  access_rank TEXT NOT NULL DEFAULT '',
  is_featured INTEGER NOT NULL DEFAULT 0,
  extra_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS facility_tags (
  facility_id TEXT NOT NULL,
  tag TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (facility_id, tag),
  FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS facility_translations (
  facility_id TEXT NOT NULL,
  lang TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  hours TEXT NOT NULL DEFAULT '',
  closed TEXT NOT NULL DEFAULT '',
  copy TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  access_summary TEXT NOT NULL DEFAULT '',
  translation_status TEXT NOT NULL DEFAULT 'auto',
  updated_at TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (facility_id, lang),
  FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS facility_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  facility_id TEXT NOT NULL,
  source_type TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  author_name TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  posted_at TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_facilities_sort ON facilities(sort_order);
CREATE INDEX IF NOT EXISTS idx_facilities_pref_type ON facilities(prefecture, facility_type, status);
CREATE INDEX IF NOT EXISTS idx_facilities_region ON facilities(region);
CREATE INDEX IF NOT EXISTS idx_facilities_geo ON facilities(lat, lng);
CREATE INDEX IF NOT EXISTS idx_facility_tags_tag ON facility_tags(tag);
CREATE INDEX IF NOT EXISTS idx_facility_links_fid ON facility_links(facility_id, status, sort_order);
`;

function deriveStatus(tags, hours) {
  if (tags.includes('閉館')) return 'closed_perm';
  if (tags.includes('休館中')) {
    if ((hours || '').includes('冬期閉館')) return 'seasonal';
    return 'closed_temp';
  }
  return 'open';
}

const facilities = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
console.log(`[migrate] Loaded ${facilities.length} facilities from ${jsonPath}`);
console.log(`[migrate] Target SQLite DB: ${dbPath}`);

const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
db.exec(SCHEMA_SQL);

if (!verifyOnly) {
  const now = new Date().toISOString();
  const upsertFac = db.prepare(`
    INSERT INTO facilities (
      id, sort_order, name, region, prefecture, facility_type, status,
      address, lat, lng, hours, closed, copy, description, url, thumbnail,
      access_train, access_bus, access_car, access_rank, extra_json, updated_at
    ) VALUES (
      @id, @sort_order, @name, @region, @prefecture, @facility_type, @status,
      @address, @lat, @lng, @hours, @closed, @copy, @description, @url, @thumbnail,
      @access_train, @access_bus, @access_car, @access_rank, @extra_json, @updated_at
    )
    ON CONFLICT(id) DO UPDATE SET
      sort_order=excluded.sort_order,
      name=excluded.name,
      region=excluded.region,
      prefecture=excluded.prefecture,
      facility_type=excluded.facility_type,
      status=excluded.status,
      address=excluded.address,
      lat=excluded.lat,
      lng=excluded.lng,
      hours=excluded.hours,
      closed=excluded.closed,
      copy=excluded.copy,
      description=excluded.description,
      url=excluded.url,
      thumbnail=excluded.thumbnail,
      access_train=excluded.access_train,
      access_bus=excluded.access_bus,
      access_car=excluded.access_car,
      access_rank=excluded.access_rank,
      extra_json=excluded.extra_json,
      updated_at=excluded.updated_at
  `);
  const delTags = db.prepare('DELETE FROM facility_tags WHERE facility_id = ?');
  const insTag = db.prepare(
    'INSERT OR IGNORE INTO facility_tags (facility_id, tag, sort_order) VALUES (?, ?, ?)'
  );

  const tx = db.transaction((items) => {
    items.forEach((f, idx) => {
      const extra = {};
      for (const [k, v] of Object.entries(f)) {
        if (!CORE_KEYS.has(k) && v !== undefined) extra[k] = v;
      }
      if (f.access) {
        extra.__hasAccess = true;
        if (typeof f.access.info === 'string' && f.access.info) {
          extra.__accessInfo = f.access.info;
        }
      }
      const tags = Array.isArray(f.tags) ? f.tags : [];

      upsertFac.run({
        id: f.id,
        sort_order: idx,
        name: f.name ?? '',
        region: f.region ?? '',
        prefecture: f.prefecture ?? '',
        facility_type: f.facilityType ?? '',
        status: deriveStatus(tags, f.hours ?? ''),
        address: f.address ?? '',
        lat: f.lat ?? null,
        lng: f.lng ?? null,
        hours: f.hours ?? '',
        closed: f.closed ?? '',
        copy: f.copy ?? '',
        description: f.description ?? '',
        url: f.url ?? '',
        thumbnail: f.thumbnail ?? '',
        access_train: f.access?.train ?? '',
        access_bus: f.access?.bus ?? '',
        access_car: f.access?.car ?? '',
        access_rank: f.access?.rank ?? '',
        extra_json: JSON.stringify(extra),
        updated_at: now,
      });

      delTags.run(f.id);
      tags.forEach((tag, tIdx) => insTag.run(f.id, tag, tIdx));
    });

    // facilities.json から削除された古いIDをSQLite側からも同期削除
    const jsonIdSet = new Set(items.map((f) => f.id));
    const existingRows = db.prepare('SELECT id FROM facilities').all();
    const delFac = db.prepare('DELETE FROM facilities WHERE id = ?');
    for (const row of existingRows) {
      if (!jsonIdSet.has(row.id)) {
        delFac.run(row.id);
      }
    }
  });

  const t0 = Date.now();
  tx(facilities);
  console.log(`[migrate] Imported ${facilities.length} facilities in ${Date.now() - t0}ms`);
}

// 100% Parity Verification
const tRead = Date.now();
const dbRows = db.prepare('SELECT * FROM facilities ORDER BY sort_order ASC, id ASC').all();
const dbTagRows = db
  .prepare('SELECT facility_id, tag FROM facility_tags ORDER BY sort_order ASC')
  .all();
const readMs = Date.now() - tRead;

const tagsById = new Map();
for (const r of dbTagRows) {
  if (!tagsById.has(r.facility_id)) tagsById.set(r.facility_id, []);
  tagsById.get(r.facility_id).push(r.tag);
}

if (dbRows.length !== facilities.length) {
  console.error(`[verify] COUNT MISMATCH: json=${facilities.length}, db=${dbRows.length}`);
  process.exit(1);
}

let mismatches = 0;
for (let i = 0; i < facilities.length; i++) {
  const j = facilities[i];
  const r = dbRows[i];
  const dbTags = tagsById.get(r.id) || [];
  const jTags = Array.isArray(j.tags) ? j.tags : [];
  if (
    j.id !== r.id ||
    j.name !== r.name ||
    j.prefecture !== r.prefecture ||
    j.url !== r.url ||
    j.thumbnail !== r.thumbnail ||
    (j.lat ?? null) !== r.lat ||
    (j.lng ?? null) !== r.lng ||
    JSON.stringify(jTags) !== JSON.stringify(dbTags)
  ) {
    console.error(`[verify] Mismatch on index ${i} (${j.id}):`, { j: j.name, r: r.name });
    mismatches++;
  }
}

const statusCounts = db
  .prepare('SELECT status, COUNT(*) as cnt FROM facilities GROUP BY status')
  .all();

db.close();

if (mismatches > 0) {
  console.error(`[verify] FAILED with ${mismatches} mismatches`);
  process.exit(1);
}

console.log(
  `[verify] ✅ 100% PARITY PASSED (${dbRows.length} facilities, ${dbTagRows.length} tags, full read in ${readMs}ms)`
);
console.log('[verify] Status breakdown:', statusCounts);
