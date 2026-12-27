import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import type Database from 'better-sqlite3';

type DatabaseConstructor = typeof Database;
let cachedDatabaseCtor: DatabaseConstructor | null = null;

function loadBetterSqlite3(): DatabaseConstructor {
  if (!cachedDatabaseCtor) {
    const req = createRequire(path.join(process.cwd(), 'package.json'));
    const pkgName = ['better', 'sqlite3'].join('-');
    cachedDatabaseCtor = req(pkgName) as DatabaseConstructor;
  }
  return cachedDatabaseCtor;
}

export interface DbFacilityAccess {
  train?: string;
  bus?: string;
  car?: string;
  rank?: string;
}

export interface DbFacility {
  id: string;
  name: string;
  region: string;
  prefecture: string;
  address: string;
  hours: string;
  closed: string;
  description: string;
  copy: string;
  url: string;
  thumbnail: string;
  tags: string[];
  facilityType?: string;
  access?: DbFacilityAccess;
  lat?: number;
  lng?: number;
  [key: string]: unknown;
}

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

export function isSqliteEnabled(): boolean {
  return process.env.USE_SQLITE !== 'false';
}

export function resolveDbPath(): string {
  if (process.env.JOMON_DB_PATH) {
    return process.env.JOMON_DB_PATH;
  }
  if (process.platform === 'linux' && (fs.existsSync('/var/lib/jomon-portal') || fs.existsSync('/root/jomon-portal'))) {
    return '/var/lib/jomon-portal/jomon.db';
  }
  return path.join(process.cwd(), 'data', 'jomon.db');
}

export const SCHEMA_SQL = `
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

export function deriveStatus(tags: string[], hours: string): string {
  if (tags.includes('閉館')) return 'closed_perm';
  if (tags.includes('休館中')) {
    if (hours.includes('冬期閉館')) return 'seasonal';
    return 'closed_temp';
  }
  return 'open';
}

let dbInstance: Database.Database | null = null;
let dbInstancePath: string | null = null;

export function getDb(readonly = false): Database.Database {
  const dbPath = resolveDbPath();
  if (dbInstance && dbInstancePath === dbPath && dbInstance.open) {
    return dbInstance;
  }
  const dir = path.dirname(dbPath);
  if (!readonly && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const DatabaseCtor = loadBetterSqlite3();
  const db = new DatabaseCtor(dbPath, { readonly });
  db.pragma('foreign_keys = ON');
  if (!readonly) {
    db.pragma('journal_mode = WAL');
    db.exec(SCHEMA_SQL);
  }
  dbInstance = db;
  dbInstancePath = dbPath;
  return db;
}

export function closeDb(): void {
  if (dbInstance && dbInstance.open) {
    dbInstance.close();
  }
  dbInstance = null;
  dbInstancePath = null;
}

interface FacilityRow {
  id: string;
  sort_order: number;
  name: string;
  region: string;
  prefecture: string;
  facility_type: string;
  status: string;
  address: string;
  lat: number | null;
  lng: number | null;
  hours: string;
  closed: string;
  copy: string;
  description: string;
  url: string;
  thumbnail: string;
  access_train: string;
  access_bus: string;
  access_car: string;
  access_rank: string;
  extra_json: string;
}

function rowToFacility(row: FacilityRow, tags: string[]): DbFacility {
  let extra: Record<string, unknown> = {};
  if (row.extra_json && row.extra_json !== '{}') {
    try {
      extra = JSON.parse(row.extra_json) as Record<string, unknown>;
    } catch {
      extra = {};
    }
  }

  const facility: DbFacility = {
    ...extra,
    id: row.id,
    name: row.name,
    region: row.region,
    prefecture: row.prefecture,
    address: row.address,
    hours: row.hours,
    closed: row.closed,
    description: row.description,
    copy: row.copy,
    url: row.url,
    thumbnail: row.thumbnail,
    tags,
  };

  if (row.facility_type) {
    facility.facilityType = row.facility_type;
  }

  const hasAccess =
    row.access_train !== '' ||
    row.access_bus !== '' ||
    row.access_car !== '' ||
    row.access_rank !== '' ||
    typeof extra.__accessInfo === 'string' ||
    extra.__hasAccess === true;
  const accessInfo = typeof extra.__accessInfo === 'string' ? extra.__accessInfo : undefined;
  delete facility.__hasAccess;
  delete facility.__accessInfo;

  if (hasAccess) {
    facility.access = {
      train: row.access_train,
      bus: row.access_bus,
      car: row.access_car,
      rank: row.access_rank,
      ...(accessInfo ? { info: accessInfo } : {}),
    };
  }

  if (row.lat !== null && row.lat !== undefined) facility.lat = row.lat;
  if (row.lng !== null && row.lng !== undefined) facility.lng = row.lng;

  return facility;
}

export function getAllFacilitiesFromDb<T = DbFacility>(): T[] {
  const db = getDb(true);
  const rows = db
    .prepare('SELECT * FROM facilities ORDER BY sort_order ASC, id ASC')
    .all() as FacilityRow[];
  const tagRows = db
    .prepare('SELECT facility_id, tag FROM facility_tags ORDER BY sort_order ASC')
    .all() as { facility_id: string; tag: string }[];

  const tagsById = new Map<string, string[]>();
  for (const tr of tagRows) {
    let arr = tagsById.get(tr.facility_id);
    if (!arr) {
      arr = [];
      tagsById.set(tr.facility_id, arr);
    }
    arr.push(tr.tag);
  }

  return rows.map((row) => rowToFacility(row, tagsById.get(row.id) ?? []) as unknown as T);
}

export function getFacilityByIdFromDb<T = DbFacility>(id: string): T | undefined {
  const db = getDb(true);
  const row = db.prepare('SELECT * FROM facilities WHERE id = ?').get(id) as
    | FacilityRow
    | undefined;
  if (!row) return undefined;
  const tagRows = db
    .prepare('SELECT tag FROM facility_tags WHERE facility_id = ? ORDER BY sort_order ASC')
    .all(id) as { tag: string }[];
  return rowToFacility(
    row,
    tagRows.map((r) => r.tag)
  ) as unknown as T;
}

export function upsertFacilityToDb(facility: DbFacility, sortOrder = 0): void {
  const db = getDb(false);
  const extra: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(facility)) {
    if (!CORE_KEYS.has(k) && v !== undefined) {
      extra[k] = v;
    }
  }
  if (facility.access) {
    extra.__hasAccess = true;
    const info = (facility.access as Record<string, unknown>).info;
    if (typeof info === 'string' && info) {
      extra.__accessInfo = info;
    }
  }

  const tags = Array.isArray(facility.tags) ? facility.tags : [];
  const status = deriveStatus(tags, facility.hours ?? '');
  const now = new Date().toISOString();

  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO facilities (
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
        updated_at=excluded.updated_at`
    ).run({
      id: facility.id,
      sort_order: sortOrder,
      name: facility.name ?? '',
      region: facility.region ?? '',
      prefecture: facility.prefecture ?? '',
      facility_type: facility.facilityType ?? '',
      status,
      address: facility.address ?? '',
      lat: facility.lat ?? null,
      lng: facility.lng ?? null,
      hours: facility.hours ?? '',
      closed: facility.closed ?? '',
      copy: facility.copy ?? '',
      description: facility.description ?? '',
      url: facility.url ?? '',
      thumbnail: facility.thumbnail ?? '',
      access_train: facility.access?.train ?? '',
      access_bus: facility.access?.bus ?? '',
      access_car: facility.access?.car ?? '',
      access_rank: facility.access?.rank ?? '',
      extra_json: JSON.stringify(extra),
      updated_at: now,
    });

    db.prepare('DELETE FROM facility_tags WHERE facility_id = ?').run(facility.id);
    const insTag = db.prepare(
      'INSERT OR IGNORE INTO facility_tags (facility_id, tag, sort_order) VALUES (?, ?, ?)'
    );
    tags.forEach((tag, idx) => {
      insTag.run(facility.id, tag, idx);
    });
  });

  tx();
}

export function replaceAllFacilitiesInDb(facilities: DbFacility[]): void {
  const db = getDb(false);
  const now = new Date().toISOString();

  const upsertFac = db.prepare(
    `INSERT INTO facilities (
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
      updated_at=excluded.updated_at`
  );
  const delTags = db.prepare('DELETE FROM facility_tags WHERE facility_id = ?');
  const insTag = db.prepare(
    'INSERT OR IGNORE INTO facility_tags (facility_id, tag, sort_order) VALUES (?, ?, ?)'
  );

  const tx = db.transaction((items: DbFacility[]) => {
    const incomingIds = new Set(items.map((f) => f.id));
    const existingRows = db.prepare('SELECT id FROM facilities').all() as { id: string }[];
    const delFac = db.prepare('DELETE FROM facilities WHERE id = ?');
    for (const row of existingRows) {
      if (!incomingIds.has(row.id)) {
        delFac.run(row.id);
      }
    }

    items.forEach((f, idx) => {
      const extra: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(f)) {
        if (!CORE_KEYS.has(k) && v !== undefined) extra[k] = v;
      }
      if (f.access) {
        extra.__hasAccess = true;
        const info = (f.access as Record<string, unknown>).info;
        if (typeof info === 'string' && info) extra.__accessInfo = info;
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
  });

  tx(facilities);
}
