export interface StampState {
  visited: string[];
  want: string[];
  nickname?: string;
  updatedAt: string;
}

const STORAGE_KEY = 'jomon_portal_stamps_v1';
export const STAMPS_EVENT = 'jomon-stamps-changed';

const EMPTY_STATE: StampState = {
  visited: [],
  want: [],
  nickname: '',
  updatedAt: '',
};

function sanitizeNickname(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t]/g, ' ').trim().slice(0, 20);
}

function uniqueIds(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  return Array.from(
    new Set(
      list
        .map((v) => String(v || '').trim())
        .filter((v) => /^\d{3,5}$/.test(v))
    )
  ).sort((a, b) => Number(a) - Number(b));
}

export function loadStamps(): StampState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw);
    return {
      visited: uniqueIds(parsed?.visited),
      want: uniqueIds(parsed?.want),
      nickname: sanitizeNickname(parsed?.nickname),
      updatedAt: typeof parsed?.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveStamps(next: StampState): StampState {
  const normalized: StampState = {
    visited: uniqueIds(next.visited),
    want: uniqueIds(next.want),
    nickname: sanitizeNickname(next.nickname),
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent(STAMPS_EVENT, { detail: normalized }));
    } catch {
      // ignore storage quota errors
    }
  }
  return normalized;
}

export function toggleVisited(id: string): StampState {
  const cur = loadStamps();
  const has = cur.visited.includes(id);
  const visited = has ? cur.visited.filter((x) => x !== id) : [...cur.visited, id];
  // 行った！を付けたら「行きたい」からは自動で外す
  const want = !has ? cur.want.filter((x) => x !== id) : cur.want;
  return saveStamps({ visited, want, nickname: cur.nickname, updatedAt: '' });
}

export function toggleWant(id: string): StampState {
  const cur = loadStamps();
  const has = cur.want.includes(id);
  const want = has ? cur.want.filter((x) => x !== id) : [...cur.want, id];
  return saveStamps({ visited: cur.visited, want, nickname: cur.nickname, updatedAt: '' });
}

export function setStampNickname(nickname: string): StampState {
  const cur = loadStamps();
  return saveStamps({
    visited: cur.visited,
    want: cur.want,
    nickname: sanitizeNickname(nickname),
    updatedAt: '',
  });
}

export function getJomonRank(visitedCount: number): { title: string; badge: string } {
  if (visitedCount >= 150) return { title: '完全制覇・縄文神', badge: '👑' };
  if (visitedCount >= 100) return { title: '縄文の賢者', badge: '🌟' };
  if (visitedCount >= 60) return { title: '大集落の長', badge: '🔥' };
  if (visitedCount >= 30) return { title: '土偶マスター', badge: '🏺' };
  if (visitedCount >= 15) return { title: '列島探検家', badge: '🛶' };
  if (visitedCount >= 5) return { title: '貝塚ハンター', badge: '🐚' };
  if (visitedCount >= 1) return { title: '旅立ちの縄文人', badge: '🌿' };
  return { title: '縄文見習い', badge: '🌱' };
}

export function exportStampCode(state: StampState): string {
  const nick = sanitizeNickname(state.nickname);
  const payloadObj: { v: string[]; w: string[]; n?: string } = {
    v: state.visited,
    w: state.want,
  };
  if (nick) payloadObj.n = nick;
  const payload = JSON.stringify(payloadObj);
  if (typeof window === 'undefined') return '';
  return 'JM1-' + window.btoa(unescape(encodeURIComponent(payload)));
}

export function exportStampRestoreUrl(state: StampState): string {
  const code = exportStampCode(state);
  if (!code) return '';
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://www.jomon-portal.jp';
  return `${origin}/stamps?code=${encodeURIComponent(code)}`;
}

export function importStampCode(input: string): StampState | null {
  let trimmed = (input || '').trim();
  // フルURLが貼り付けられた場合も ?code=JM1-... を抽出
  if (trimmed.includes('code=JM1-')) {
    try {
      const u = new URL(trimmed);
      const fromUrl = u.searchParams.get('code');
      if (fromUrl) trimmed = fromUrl.trim();
    } catch {
      const m = trimmed.match(/code=(JM1-[A-Za-z0-9+/=%_-]+)/);
      if (m) trimmed = decodeURIComponent(m[1]).trim();
    }
  }
  if (!trimmed.startsWith('JM1-')) return null;
  try {
    const json = decodeURIComponent(escape(window.atob(trimmed.slice(4))));
    const parsed = JSON.parse(json);
    const visited = uniqueIds(parsed?.v);
    const want = uniqueIds(parsed?.w);
    const nickname = sanitizeNickname(parsed?.n);
    return saveStamps({ visited, want, nickname, updatedAt: '' });
  } catch {
    return null;
  }
}
