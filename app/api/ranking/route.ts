import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface RankingEntry {
  id: string;
  name: string;
  shells: number;
  diff: number;
  char: 'boy' | 'girl';
  sec: number;
  ending: string;
  at: number;
}

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  return { url: url.replace(/\/+$/, ''), token };
}

async function redisCmd(cfg: { url: string; token: string }, args: string[]) {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`Redis HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

function getBoardKey(diffParam: string) {
  if (diffParam === '0' || diffParam === '1' || diffParam === '2' || diffParam === '3') {
    return `jomon:rank:d:${diffParam}`;
  }
  return 'jomon:rank:all';
}

function sanitizeText(str: unknown, maxLen: number) {
  return String(str || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function resolveRankingFilePath(): string {
  const prodDir = '/root/jomon-portal/app/data';
  if (fs.existsSync(prodDir)) {
    return path.join(prodDir, 'survivor-ranking.json');
  }
  return path.join(process.cwd(), 'app', 'data', 'survivor-ranking.json');
}

function loadLocalFileRanking(): RankingEntry[] {
  try {
    const filePath = resolveRankingFilePath();
    if (!fs.existsSync(filePath)) return [];
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveLocalFileRanking(entries: RankingEntry[]) {
  const filePath = resolveRankingFilePath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(entries, null, 2), 'utf-8');
}

export async function GET(request: NextRequest) {
  const diff = request.nextUrl.searchParams.get('diff') || 'all';
  const cfg = getRedisConfig();

  try {
    if (cfg.url && cfg.token) {
      const key = getBoardKey(diff);
      const raw = await redisCmd(cfg, ['ZREVRANGE', key, '0', '29']);
      const entries = (Array.isArray(raw) ? raw : [])
        .map((item: string) => {
          try {
            return JSON.parse(item);
          } catch {
            return null;
          }
        })
        .filter(Boolean);
      return NextResponse.json({ ok: true, mode: 'online', diff, entries });
    }

    const all = loadLocalFileRanking();
    const filtered =
      diff === 'all' ? all : all.filter((e) => String(e.diff) === diff);
    filtered.sort((a, b) => b.shells - a.shells || b.sec - a.sec);
    return NextResponse.json({
      ok: true,
      mode: 'online',
      diff,
      entries: filtered.slice(0, 30),
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'SERVER_ERROR' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = sanitizeText(body.name, 12);
    const shells = Math.floor(Number(body.shells) || 0);
    const diff = Number(body.diff);
    const char: 'boy' | 'girl' = body.char === 'girl' ? 'girl' : 'boy';
    const sec = Math.max(0, Math.min(1000, Math.floor(Number(body.sec) || 0)));
    const ending = sanitizeText(body.ending, 24);

    if (!name) return NextResponse.json({ ok: false, error: 'INVALID_NAME' }, { status: 400 });
    if (shells <= 0 || shells > 500000) {
      return NextResponse.json({ ok: false, error: 'INVALID_SHELLS' }, { status: 400 });
    }
    if (![0, 1, 2, 3].includes(diff)) {
      return NextResponse.json({ ok: false, error: 'INVALID_DIFF' }, { status: 400 });
    }

    const entry: RankingEntry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      shells,
      diff,
      char,
      sec,
      ending,
      at: Date.now(),
    };

    const cfg = getRedisConfig();
    if (cfg.url && cfg.token) {
      const payload = JSON.stringify(entry);
      await redisCmd(cfg, ['ZADD', 'jomon:rank:all', String(shells), payload]);
      await redisCmd(cfg, ['ZREMRANGEBYRANK', 'jomon:rank:all', '0', '-101']);
      const diffKey = getBoardKey(String(diff));
      await redisCmd(cfg, ['ZADD', diffKey, String(shells), payload]);
      await redisCmd(cfg, ['ZREMRANGEBYRANK', diffKey, '0', '-101']);
      return NextResponse.json({ ok: true, mode: 'online', entry });
    }

    const all = loadLocalFileRanking();
    all.push(entry);
    all.sort((a, b) => b.shells - a.shells || b.sec - a.sec);
    saveLocalFileRanking(all.slice(0, 200));
    return NextResponse.json({ ok: true, mode: 'online', entry });
  } catch {
    return NextResponse.json({ ok: false, error: 'SERVER_ERROR' }, { status: 500 });
  }
}
