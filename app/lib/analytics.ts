import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface DailyAnalytics {
  pv: number;
  uu: number;
  devices: {
    mobile: number;
    desktop: number;
  };
  referrers: {
    google: number;
    x: number;
    yahoo: number;
    direct: number;
    other: number;
  };
  /** 外部リファラーのホスト名別カウント（例: chatgpt.com, note.com, bing.com） */
  referrerDomains?: Record<string, number>;
  paths: Record<string, number>;
}

export interface MonthlyArchiveEntry {
  pv: number;
  uu: number;
  devices: {
    mobile: number;
    desktop: number;
  };
  referrers: {
    google: number;
    x: number;
    yahoo: number;
    direct: number;
    other: number;
  };
}

export interface AnalyticsStore {
  updatedAt: string;
  daily: Record<string, DailyAnalytics>;
  /** 365日を超えた古い日次データを YYYY-MM 単位で永続ロールアップ保存 */
  monthlyArchive?: Record<string, MonthlyArchiveEntry>;
}

// メモリ上の日次ユニーク訪問者キャッシュ（生IPは保存せず日次ソルト付きハッシュのみ保持）
const dailyVisitorCache = new Map<string, Set<string>>();

export function getAnalyticsFilePath(): string {
  // 本番 ConoHa VPS では git reset --hard の影響を受けない永続ディレクトリを使用
  if (fs.existsSync("/root/jomon-portal")) {
    const persistentDir = "/root/jomon-portal-data";
    if (!fs.existsSync(persistentDir)) {
      fs.mkdirSync(persistentDir, { recursive: true });
    }
    return path.join(persistentDir, "analytics.json");
  }
  const localDir = path.join(process.cwd(), "app", "data");
  if (!fs.existsSync(localDir)) {
    fs.mkdirSync(localDir, { recursive: true });
  }
  return path.join(localDir, "analytics.json");
}

export function getJstDateString(date = new Date()): string {
  const jst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

export function loadAnalytics(): AnalyticsStore {
  const filePath = getAnalyticsFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw) as AnalyticsStore;
      if (parsed && typeof parsed.daily === "object") {
        return {
          updatedAt: parsed.updatedAt || new Date().toISOString(),
          daily: parsed.daily,
          monthlyArchive: parsed.monthlyArchive || {},
        };
      }
    }
  } catch (err) {
    console.warn("[analytics] Failed to load:", err);
  }
  return { updatedAt: new Date().toISOString(), daily: {}, monthlyArchive: {} };
}

export function saveAnalytics(store: AnalyticsStore): void {
  const filePath = getAnalyticsFilePath();
  if (!store.monthlyArchive) store.monthlyArchive = {};

  // 日別データは過去365日分保持。それより古い日付は月別アーカイブへ合算して永続保存
  const sortedDates = Object.keys(store.daily).sort();
  if (sortedDates.length > 365) {
    const toArchive = sortedDates.slice(0, sortedDates.length - 365);
    for (const d of toArchive) {
      const day = store.daily[d];
      const ym = d.slice(0, 7);
      if (day && /^\d{4}-\d{2}$/.test(ym)) {
        if (!store.monthlyArchive[ym]) {
          store.monthlyArchive[ym] = {
            pv: 0,
            uu: 0,
            devices: { mobile: 0, desktop: 0 },
            referrers: { google: 0, x: 0, yahoo: 0, direct: 0, other: 0 },
          };
        }
        const m = store.monthlyArchive[ym];
        m.pv += day.pv || 0;
        m.uu += day.uu || 0;
        m.devices.mobile += day.devices?.mobile || 0;
        m.devices.desktop += day.devices?.desktop || 0;
        m.referrers.google += day.referrers?.google || 0;
        m.referrers.x += day.referrers?.x || 0;
        m.referrers.yahoo += day.referrers?.yahoo || 0;
        m.referrers.direct += day.referrers?.direct || 0;
        m.referrers.other += day.referrers?.other || 0;
      }
      delete store.daily[d];
    }
  }
  store.updatedAt = new Date().toISOString();

  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), "utf-8");
  fs.renameSync(tmpPath, filePath);
}

export function extractExternalDomain(referrer: string): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || host.includes("jomon-portal.jp") || host === "localhost" || host === "127.0.0.1") {
      return null;
    }
    return host.slice(0, 80);
  } catch {
    return null;
  }
}

export function classifyReferrer(referrer: string): keyof DailyAnalytics["referrers"] {
  if (!referrer) return "direct";
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (host.includes("jomon-portal.jp") || host === "localhost") return "direct";
    if (host.includes("google.")) return "google";
    if (host === "t.co" || host.includes("twitter.com") || host.includes("x.com")) return "x";
    if (host.includes("yahoo.")) return "yahoo";
    return "other";
  } catch {
    return "direct";
  }
}

export function isBotUserAgent(ua: string): boolean {
  return /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|twitterbot|line-poker|headless|lighthouse|pingdom|uptimerobot|curl|wget|python-requests/i.test(
    ua
  );
}

export function recordPageView(params: {
  pagePath: string;
  referrer: string;
  userAgent: string;
  clientIp: string;
}): void {
  const { pagePath, referrer, userAgent, clientIp } = params;
  if (!pagePath || pagePath.startsWith("/admin") || pagePath.startsWith("/api")) return;
  if (isBotUserAgent(userAgent)) return;

  const today = getJstDateString();
  const normalizedPath = pagePath.split("?")[0].replace(/\/+$/, "") || "/";
  const isMobile = /iphone|ipad|ipod|android|mobile/i.test(userAgent);
  const refType = classifyReferrer(referrer);
  const extDomain = extractExternalDomain(referrer);

  // 日次ソルト付きハッシュ（翌日になると別ハッシュになるため個人追跡不可）
  const visitorHash = crypto
    .createHash("sha256")
    .update(`${today}|${clientIp}|${userAgent.slice(0, 60)}`)
    .digest("hex")
    .slice(0, 12);

  // メモリキャッシュの古い日付を掃除
  for (const key of dailyVisitorCache.keys()) {
    if (key !== today) dailyVisitorCache.delete(key);
  }
  let todaySet = dailyVisitorCache.get(today);
  if (!todaySet) {
    todaySet = new Set<string>();
    dailyVisitorCache.set(today, todaySet);
  }
  const isNewVisitor = !todaySet.has(visitorHash);
  if (isNewVisitor) todaySet.add(visitorHash);

  const store = loadAnalytics();
  if (!store.daily[today]) {
    store.daily[today] = {
      pv: 0,
      uu: 0,
      devices: { mobile: 0, desktop: 0 },
      referrers: { google: 0, x: 0, yahoo: 0, direct: 0, other: 0 },
      referrerDomains: {},
      paths: {},
    };
  }

  const entry = store.daily[today];
  entry.pv += 1;
  if (isNewVisitor) entry.uu += 1;
  entry.devices[isMobile ? "mobile" : "desktop"] += 1;
  entry.referrers[refType] += 1;
  if (extDomain) {
    if (!entry.referrerDomains) entry.referrerDomains = {};
    entry.referrerDomains[extDomain] = (entry.referrerDomains[extDomain] || 0) + 1;
  }
  entry.paths[normalizedPath] = (entry.paths[normalizedPath] || 0) + 1;

  saveAnalytics(store);
}
