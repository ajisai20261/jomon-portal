import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface RankingEntry {
  id: string;
  clientId?: string;
  name: string;
  shells: number;
  diff: number;
  char: 'boy' | 'girl';
  sec: number;
  ending: string;
  at: number;
}

// 荒らし防止：許可された「縄文風二つ名」の組み合わせのみ登録可能
const ALLOWED_PREFIXES = new Set([
  '黒曜石の', '翡翠の', '火焔の', '貝塚の', '縄文の', '深森の',
  '朝霧の', '星詠みの', '荒海の', '大地の', '白雪の', '紅蓮の',
  '三内丸山の', '加曽利の', '大湯の', '尖石の', '亀ヶ岡の', '八ヶ岳の',
  '津軽の', '阿蘇の', '桜島の', '北国の', '南風の', '古の',
]);

const ALLOWED_SUFFIXES = new Set([
  '狩人', '採集民', '長老', '族長', '土偶使い', '土器職人',
  '丸木舟乗り', '旅人', '守り人', '語り部', '開拓者', '弓使い',
  '槍使い', '見張り番', '焚き火守', '貝殻集め', '森の民', '海の民',
  '山の民', '生存者',
]);

function isValidPresetName(name: string): boolean {
  for (const pre of ALLOWED_PREFIXES) {
    if (name.startsWith(pre)) {
      const suf = name.slice(pre.length);
      if (ALLOWED_SUFFIXES.has(suf)) return true;
    }
  }
  return false;
}

// IPベースのレート制限（30秒に1回・1時間に10回まで）
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(ip: string): { ok: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;
  const recent = (rateLimitMap.get(ip) || []).filter((ts) => ts > oneHourAgo);

  if (recent.length > 0) {
    const last = recent[recent.length - 1];
    const diffMs = now - last;
    if (diffMs < 30 * 1000) {
      return { ok: false, retryAfterSec: Math.ceil((30 * 1000 - diffMs) / 1000) };
    }
  }
  if (recent.length >= 10) {
    return { ok: false, retryAfterSec: 300 };
  }

  recent.push(now);
  rateLimitMap.set(ip, recent);

  // メモリ肥大化防止のため古いエントリを適宜掃除
  if (rateLimitMap.size > 1000) {
    for (const [k, list] of rateLimitMap.entries()) {
      const kept = list.filter((ts) => ts > oneHourAgo);
      if (kept.length === 0) rateLimitMap.delete(k);
      else rateLimitMap.set(k, kept);
    }
  }

  return { ok: true };
}

function getClientIp(request: NextRequest): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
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
  if (diffParam === '-1' || diffParam === '0' || diffParam === '1' || diffParam === '2' || diffParam === '3') {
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
        .filter((e): e is RankingEntry => Boolean(e && isValidPresetName(e.name)));
      return NextResponse.json({ ok: true, mode: 'online', diff, entries });
    }

    const all = loadLocalFileRanking().filter((e) => isValidPresetName(e.name));
    const filtered =
      diff === 'all' ? all : all.filter((e) => String(e.diff) === diff);
    filtered.sort((a, b) => b.shells - a.shells || b.sec - a.sec);
    const sanitized = filtered.slice(0, 30).map(({ clientId: _cid, ...pub }) => pub);
    return NextResponse.json({
      ok: true,
      mode: 'online',
      diff,
      entries: sanitized,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'SERVER_ERROR' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(ip);
    if (!rl.ok) {
      return NextResponse.json(
        { ok: false, error: `連続登録はできません（${rl.retryAfterSec}秒後に再試行してください）` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const name = sanitizeText(body.name, 20);
    const clientId = sanitizeText(body.clientId, 40).replace(/[^a-zA-Z0-9_-]/g, '');
    const shells = Math.floor(Number(body.shells) || 0);
    const diff = Number(body.diff);
    const char: 'boy' | 'girl' = body.char === 'girl' ? 'girl' : 'boy';
    const sec = Math.max(0, Math.min(1200, Math.floor(Number(body.sec) || 0)));
    const ending = sanitizeText(body.ending, 24);

    // 1. 縄文風二つ名ホワイトリスト検証
    if (!isValidPresetName(name)) {
      return NextResponse.json({ ok: false, error: '許可された二つ名から選択してください' }, { status: 400 });
    }

    // 2. 難易度チェック
    if (![-1, 0, 1, 2, 3].includes(diff)) {
      return NextResponse.json({ ok: false, error: 'INVALID_DIFF' }, { status: 400 });
    }

    // 3. プレイ時間・スコア妥当性チェック
    if (sec < 10) {
      return NextResponse.json({ ok: false, error: '10秒以上生存した記録から登録できます' }, { status: 400 });
    }
    const maxPlausibleShells = Math.min(500000, Math.max(3000, sec * 1000));
    if (shells <= 0 || shells > maxPlausibleShells) {
      return NextResponse.json({ ok: false, error: '記録の検証に失敗しました' }, { status: 400 });
    }

    const entry: RankingEntry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      clientId: clientId || undefined,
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
      const payload = JSON.stringify({ ...entry, clientId: undefined });
      await redisCmd(cfg, ['ZADD', 'jomon:rank:all', String(shells), payload]);
      await redisCmd(cfg, ['ZREMRANGEBYRANK', 'jomon:rank:all', '0', '-101']);
      const diffKey = getBoardKey(String(diff));
      await redisCmd(cfg, ['ZADD', diffKey, String(shells), payload]);
      await redisCmd(cfg, ['ZREMRANGEBYRANK', diffKey, '0', '-101']);
      return NextResponse.json({ ok: true, mode: 'online', entry });
    }

    // ファイルベース：同一プレイヤー(clientId)＆同一難易度は自己ベストのみ上書き（埋め尽くし防止）
    let all = loadLocalFileRanking().filter((e) => isValidPresetName(e.name));
    if (clientId) {
      const existingIdx = all.findIndex((e) => e.clientId === clientId && e.diff === diff);
      if (existingIdx !== -1) {
        const prev = all[existingIdx];
        if (prev.shells > shells || (prev.shells === shells && prev.sec >= sec)) {
          return NextResponse.json({
            ok: true,
            mode: 'online',
            keptBest: true,
            entry: { ...prev, clientId: undefined },
          });
        }
        all.splice(existingIdx, 1);
      }
    }

    all.push(entry);
    all.sort((a, b) => b.shells - a.shells || b.sec - a.sec);
    saveLocalFileRanking(all.slice(0, 200));

    return NextResponse.json({
      ok: true,
      mode: 'online',
      entry: { ...entry, clientId: undefined },
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'SERVER_ERROR' }, { status: 500 });
  }
}
