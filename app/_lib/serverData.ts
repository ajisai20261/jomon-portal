import fs from 'fs';
import path from 'path';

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
let facilitiesIndexCache: { mtimeMs: number; byId: Map<string, number> } | null = null;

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

export function getFacilitiesCached<T = Record<string, unknown>>(): T[] {
  const { data } = readJsonCached<T[]>('facilities.json', []);
  return Array.isArray(data) ? data : [];
}

export function getFacilityByIdCached<T extends { id: string } = { id: string }>(
  id: string
): { facilities: T[]; facility: T | undefined; index: number } {
  const { data, mtimeMs } = readJsonCached<T[]>('facilities.json', []);
  const facilities = Array.isArray(data) ? data : [];

  if (!facilitiesIndexCache || facilitiesIndexCache.mtimeMs !== mtimeMs) {
    const byId = new Map<string, number>();
    for (let i = 0; i < facilities.length; i++) {
      byId.set(facilities[i].id, i);
    }
    facilitiesIndexCache = { mtimeMs, byId };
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
