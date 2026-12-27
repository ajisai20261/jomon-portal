import fs from 'fs';
import path from 'path';
import { getAllFacilitiesFromDb, isSqliteEnabled, resolveDbPath } from './db';

function resolveDataPath(filename: string): string {
  const prodPath = `/root/jomon-portal/app/data/${filename}`;
  if (fs.existsSync(prodPath)) return prodPath;
  return path.join(process.cwd(), 'app', 'data', filename);
}

interface CacheEntry<T> {
  mtimeMs: number;
  data: T;
}

const jsonCache = new Map<string, CacheEntry<unknown>>();
let facilitiesIndexCache: { key: string; byId: Map<string, number> } | null = null;
let sqliteFacilitiesCache: { key: string; data: unknown[] } | null = null;

function readJsonCached<T>(filename: string, fallback: T): { data: T; mtimeMs: number } {
  const filePath = resolveDataPath(filename);
  try {
    const stat = fs.statSync(filePath);
    const cached = jsonCache.get(filePath);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      return { data: cached.data as T, mtimeMs: stat.mtimeMs };
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as T;
    jsonCache.set(filePath, { mtimeMs: stat.mtimeMs, data: parsed });
    return { data: parsed, mtimeMs: stat.mtimeMs };
  } catch (err) {
    console.error(`[serverData] Failed to load ${filename}:`, err);
    return { data: fallback, mtimeMs: 0 };
  }
}

function readFacilitiesFromSqliteCached<T>(): { data: T[]; key: string } | null {
  try {
    const dbPath = resolveDbPath();
    if (!fs.existsSync(dbPath)) {
      console.warn(`[serverData] SQLite DB not found at ${dbPath}, falling back to JSON`);
      return null;
    }
    const stat = fs.statSync(dbPath);
    const walPath = `${dbPath}-wal`;
    const walMtime = fs.existsSync(walPath) ? fs.statSync(walPath).mtimeMs : 0;
    const key = `sqlite:${stat.mtimeMs}:${stat.size}:${walMtime}`;

    if (sqliteFacilitiesCache && sqliteFacilitiesCache.key === key) {
      return { data: sqliteFacilitiesCache.data as T[], key };
    }

    const rows = getAllFacilitiesFromDb<T>();
    if (!Array.isArray(rows) || rows.length === 0) {
      console.warn('[serverData] SQLite returned 0 facilities, falling back to JSON');
      return null;
    }

    sqliteFacilitiesCache = { key, data: rows };
    return { data: rows, key };
  } catch (err) {
    console.error('[serverData] SQLite read error, falling back to JSON:', err);
    return null;
  }
}

export function getFacilitiesCached<T = Record<string, unknown>>(): T[] {
  if (isSqliteEnabled()) {
    const fromDb = readFacilitiesFromSqliteCached<T>();
    if (fromDb) return fromDb.data;
  }
  const { data } = readJsonCached<T[]>('facilities.json', []);
  return Array.isArray(data) ? data : [];
}

export function getFacilitiesLastModified(): Date {
  try {
    if (isSqliteEnabled()) {
      const dbPath = resolveDbPath();
      if (fs.existsSync(dbPath)) {
        const stat = fs.statSync(dbPath);
        const walPath = `${dbPath}-wal`;
        const walMtime = fs.existsSync(walPath) ? fs.statSync(walPath).mtimeMs : 0;
        return new Date(Math.max(stat.mtimeMs, walMtime));
      }
    }
    const jsonPath = resolveDataPath('facilities.json');
    if (fs.existsSync(jsonPath)) {
      return new Date(fs.statSync(jsonPath).mtimeMs);
    }
  } catch {
    // fallback below
  }
  return new Date();
}

export function getFacilityByIdCached<T extends { id: string } = { id: string }>(
  id: string
): { facilities: T[]; facility: T | undefined; index: number } {
  let facilities: T[];
  let cacheKey: string;

  if (isSqliteEnabled()) {
    const fromDb = readFacilitiesFromSqliteCached<T>();
    if (fromDb) {
      facilities = fromDb.data;
      cacheKey = fromDb.key;
    } else {
      const { data, mtimeMs } = readJsonCached<T[]>('facilities.json', []);
      facilities = Array.isArray(data) ? data : [];
      cacheKey = `json:${mtimeMs}`;
    }
  } else {
    const { data, mtimeMs } = readJsonCached<T[]>('facilities.json', []);
    facilities = Array.isArray(data) ? data : [];
    cacheKey = `json:${mtimeMs}`;
  }

  if (!facilitiesIndexCache || facilitiesIndexCache.key !== cacheKey) {
    const byId = new Map<string, number>();
    for (let i = 0; i < facilities.length; i++) {
      byId.set(facilities[i].id, i);
    }
    facilitiesIndexCache = { key: cacheKey, byId };
  }

  const index = facilitiesIndexCache.byId.get(id) ?? -1;
  return {
    facilities,
    facility: index >= 0 ? facilities[index] : undefined,
    index,
  };
}

export function getEventsCached<T = Record<string, unknown>>(): T[] {
  const { data } = readJsonCached<T[]>('events.json', []);
  return Array.isArray(data) ? data : [];
}

export function getActiveEventsCached<
  T extends { date_start?: string; date_end?: string } = { date_start?: string; date_end?: string }
>(): T[] {
  const events = getEventsCached<T>();
  const jstNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const today = jstNow.toISOString().slice(0, 10);
  return events.filter((e) => (e.date_end || e.date_start || '') >= today);
}

export function getNewsCached<T = Record<string, unknown>>(): T[] {
  const { data } = readJsonCached<T[]>('jomon-news.json', []);
  return Array.isArray(data) ? data : [];
}
