/**
 * Jomon Portal - Gemini AI Event Verifier
 *
 * 新規収集されたイベント候補（未検証の開催中・開催予定イベント）の
 * 実際のページ本文・URL・日付を Gemini API にまとめて審査させ、以下を自動実行します：
 *   1. 過去のアーカイブ記事・終了済みイベント・縄文無関係ページの自動除外
 *   2. 誤抽出された開催期間（和暦・年跨ぎ等）の正確な西暦補正
 *   3. 崩れたタイトル（更新日やHTMLゴミの混入）の自動整形
 *   4. 除外したURLを app/data/blocked-event-urls.json に記録し、翌日の復活を防止
 *
 * 使い方:
 *   GEMINI_API_KEY20261336=... node scripts/verify-events-with-ai.mjs
 *   GEMINI_API_KEY20261336=... node scripts/verify-events-with-ai.mjs --dry-run
 *   GEMINI_API_KEY20261336=... node scripts/verify-events-with-ai.mjs --force
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'app', 'data');
const EVENTS_PATH = path.join(DATA_DIR, 'events.json');
const FACILITIES_PATH = path.join(DATA_DIR, 'facilities.json');
const BLOCKED_PATH = path.join(DATA_DIR, 'blocked-event-urls.json');

const IS_DRY_RUN = process.argv.includes('--dry-run');
const IS_FORCE = process.argv.includes('--force');
const LIMIT_IDX = process.argv.indexOf('--limit');
const MAX_EVENTS = LIMIT_IDX >= 0 ? Math.max(1, parseInt(process.argv[LIMIT_IDX + 1] || '60', 10)) : 60;

const API_KEY = process.env.GEMINI_API_KEY20261336 || process.env.GEMINI_API_KEY || '';
const MODELS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash'];
const BATCH_SIZE = 8;
const FETCH_TIMEOUT_MS = 9000;
const USER_AGENT = 'Mozilla/5.0 (compatible; JomonPortalBot/1.0; +https://www.jomon-portal.jp/)';

function loadJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function stripTags(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|tr|h[1-6]|dt|dd|section|article)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/[ \t\r\f\v]+/g, ' ')
    .replace(/\n\s+/g, '\n')
    .trim();
}

async function fetchPageExcerpt(url) {
  if (!url || !/^https?:\/\//.test(url)) return '';
  if (/^https?:\/\/(?:x\.com|twitter\.com|news\.google\.com)\//i.test(url)) {
    return '(SNSまたはニュースリダイレクトURLのため本文取得スキップ)';
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ja,en;q=0.8',
      },
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!res.ok) return `(HTTP ${res.status} で取得失敗)`;
    const ct = res.headers.get('content-type') || '';
    if (/pdf|image|octet-stream|zip/i.test(ct)) return '(非HTMLファイル)';

    const buf = Buffer.from(await res.arrayBuffer());
    const charsetMatch = ct.match(/charset=([^\s;]+)/i);
    let charset = charsetMatch ? charsetMatch[1].toLowerCase() : '';
    if (!charset) {
      const head = buf.slice(0, 2048).toString('latin1');
      const m = head.match(/charset=["']?([a-zA-Z0-9_\-]+)/i);
      if (m) charset = m[1].toLowerCase();
    }
    let html;
    if (charset.includes('shift_jis') || charset.includes('shift-jis') || charset.includes('sjis')) {
      html = new TextDecoder('shift_jis').decode(buf);
    } else if (charset.includes('euc-jp')) {
      html = new TextDecoder('euc-jp').decode(buf);
    } else {
      html = buf.toString('utf-8');
    }
    const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
    const text = stripTags(mainMatch ? mainMatch[1] : html);
    return text.slice(0, 1400);
  } catch (err) {
    return `(取得タイムアウト/エラー: ${err.name || 'Error'})`;
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiBatch(batch, todayStr) {
  const todayYear = Number(todayStr.slice(0, 4));
  const reiwaYear = todayYear - 2018;

  const prompt = `あなたは日本の縄文時代ポータルサイト「JOMON PORTAL」の厳格なイベント品質審査AIです。
本日は **${todayStr}**（令和${reiwaYear}年）です。

以下のイベント候補リストを1件ずつ精査し、JSON配列のみを返してください。
各イベントについて、URL・タイトル・抽出済み日付・ページ本文抜粋を確認し、以下を判定します：

1. **verdict**:
   - "reject": 以下のいずれかに該当する場合は必ず "reject"
     - 実際の開催期間が過去年（例: 2023年・2024年・2025年）または半年以上前に終了済みのアーカイブ記事
     - ページ本文やタイトルに「【終了】」「終了しました」「閉幕」と明記された過去のイベント
     - 縄文時代・旧石器・考古学・埋蔵文化財と無関係なイベント
     - 個別のイベントではなく施設トップページ・常設展案内・ブログ感想文
   - "fix": 有効な現在開催中・今後開催予定（または直近1ヶ月以内に終了したばかり）の縄文・考古系イベントだが、開始日・終了日・タイトル（先頭の更新日やHTMLゴミ等）・説明文に修正が必要な場合
   - "keep": 有効かつ日付・タイトルともに正確な場合

2. **date_start** / **date_end**:
   - 本文中の和暦（令和${reiwaYear}年=${todayYear}年、令和${reiwaYear + 1}年=${todayYear + 1}年）や西暦から正確な "YYYY-MM-DD" を出力。不明なら元の値を維持。
   - 本文から「すでに過去の年（例: 2024-01-08）に終了していた」ことが判明したら、verdict を "reject" にすること。

3. **title**:
   - 先頭の更新日（例: "2026.11.10 -->"、"2026年10月8日更新 イベント"）、"詳細はこちら"、"展覧会 開催中"、"予告 企画展示" などのゴミを取り除いた、簡潔で読みやすいイベント名（最大65文字）。

4. **facility_name**:
   - 登録されている facility_name がページ本文の実際の開催館・主催施設と異なる場合（例：博物館の企画展なのに遺跡アーカイブ名や別館名になっている場合）のみ、本文から読み取れる正確な開催施設名を出力。問題なければ空文字 ""。
   - 会場名の誤りがある場合は verdict を "fix" にすること。

5. **description**:
   - 改善が必要な場合のみ、1文（120文字以内）の簡潔な日本語紹介文。元の説明が十分なら空文字 ""。

6. **reason**:
   - 判定理由を簡潔な日本語（35文字以内）で記載。

出力スキーマ（JSON配列のみ、マークダウン不要）:
[
  {
    "id": "イベントID",
    "verdict": "keep" | "fix" | "reject",
    "date_start": "YYYY-MM-DD",
    "date_end": "YYYY-MM-DD",
    "title": "整形後タイトル",
    "facility_name": "修正後開催施設名または空文字",
    "description": "改善説明文または空文字",
    "reason": "判定理由"
  }
]

=== 審査対象イベント ===
${JSON.stringify(batch, null, 2)}
`;

  let lastErr = null;
  for (const model of MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(API_KEY)}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        lastErr = new Error(`${model} HTTP ${res.status}: ${body.slice(0, 200)}`);
        continue;
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        return { model, results: parsed };
      }
      lastErr = new Error(`${model} returned non-array JSON`);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('All Gemini models failed');
}

function isIsoDate(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

async function runPool(items, concurrency, fn) {
  const out = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      out[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return out;
}

async function main() {
  const todayStr = new Date().toISOString().slice(0, 10);
  if (!API_KEY) {
    console.log('[AI-EVENTS] GEMINI_API_KEY20261336 / GEMINI_API_KEY が未設定のためAI審査をスキップします。');
    return;
  }

  const events = loadJsonSafe(EVENTS_PATH, []);
  const facilities = loadJsonSafe(FACILITIES_PATH, []);
  const HOST_TYPE_PRIORITY = { museum: 0, both: 1, maibun: 2, park: 3, marker: 4 };
  const findFacilityByName = (name, pref) => {
    const clean = String(name || '').trim();
    if (!clean) return null;
    const candidates = facilities
      .filter((f) => f.facilityType !== 'archive' && f.facilityType in HOST_TYPE_PRIORITY)
      .filter((f) => f.name === clean || f.name.includes(clean) || clean.includes(f.name))
      .sort((a, b) => {
        const prefScoreA = pref && a.prefecture === pref ? 0 : 1;
        const prefScoreB = pref && b.prefecture === pref ? 0 : 1;
        if (prefScoreA !== prefScoreB) return prefScoreA - prefScoreB;
        return (HOST_TYPE_PRIORITY[a.facilityType] ?? 9) - (HOST_TYPE_PRIORITY[b.facilityType] ?? 9);
      });
    return candidates[0] || null;
  };
  const blockedData = loadJsonSafe(BLOCKED_PATH, { urls: {}, ids: [] });
  if (!blockedData.urls || Array.isArray(blockedData.urls)) blockedData.urls = {};
  if (!Array.isArray(blockedData.ids)) blockedData.ids = [];
  const blockedIdSet = new Set(blockedData.ids);

  const targets = events
    .filter((e) => {
      const end = e.date_end || e.date_start || '';
      const isUpcoming = !end || end >= todayStr;
      if (!isUpcoming) return false;
      if (!IS_FORCE && e.ai_verified === true) return false;
      return true;
    })
    .slice(0, MAX_EVENTS);

  console.log(`[AI-EVENTS] Start (today=${todayStr}, dryRun=${IS_DRY_RUN}, force=${IS_FORCE}, targets=${targets.length}/${events.length})`);
  if (targets.length === 0) {
    console.log('[AI-EVENTS] 未検証の開催中・開催予定イベントはありません。');
    return;
  }

  // 1. 各イベントページ本文を並列取得
  const enriched = await runPool(targets, 6, async (e) => ({
    id: e.id,
    title: e.title,
    facility_name: e.facility_name,
    date_start: e.date_start,
    date_end: e.date_end,
    url: e.url,
    description: e.description,
    page_excerpt: await fetchPageExcerpt(e.url),
  }));

  // 2. Gemini にバッチ送信
  const verdictMap = new Map();
  for (let i = 0; i < enriched.length; i += BATCH_SIZE) {
    const batch = enriched.slice(i, i + BATCH_SIZE);
    console.log(`[AI-EVENTS] Verifying batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(enriched.length / BATCH_SIZE)} (${batch.length} events)...`);
    const { model, results } = await callGeminiBatch(batch, todayStr);
    console.log(`[AI-EVENTS]   model=${model}, returned=${results.length}`);
    for (const r of results) {
      if (r && r.id) verdictMap.set(r.id, r);
    }
  }

  // 3. 判定結果を反映
  let kept = 0;
  let fixed = 0;
  let rejected = 0;
  const nextEvents = [];

  for (const e of events) {
    const v = verdictMap.get(e.id);
    if (!v) {
      nextEvents.push(e);
      continue;
    }

    if (v.verdict === 'reject') {
      rejected++;
      console.log(`  ❌ REJECT [${e.id}] ${e.title} (${e.date_start}..${e.date_end}) -> ${v.reason}`);
      if (e.url) {
        blockedData.urls[e.url] = {
          id: e.id,
          title: e.title,
          reason: v.reason || 'AI審査で除外',
          blocked_at: todayStr,
        };
      }
      blockedIdSet.add(e.id);
      continue;
    }

    const updated = { ...e, ai_verified: true, ai_verified_at: todayStr };
    let changed = false;

    if (v.verdict === 'fix') {
      if (isIsoDate(v.date_start) && v.date_start !== e.date_start) {
        updated.date_start = v.date_start;
        changed = true;
      }
      if (isIsoDate(v.date_end) && v.date_end !== e.date_end) {
        updated.date_end = v.date_end;
        changed = true;
      }
      if (typeof v.title === 'string' && v.title.trim().length >= 4 && v.title.trim() !== e.title) {
        updated.title = v.title.trim().slice(0, 80);
        changed = true;
      }
      if (typeof v.facility_name === 'string' && v.facility_name.trim().length >= 2 && v.facility_name.trim() !== e.facility_name) {
        const newName = v.facility_name.trim().slice(0, 80);
        const matchedFac = findFacilityByName(newName, e.prefecture);
        updated.facility_name = matchedFac ? matchedFac.name : newName;
        if (matchedFac?.id) {
          updated.location_id = matchedFac.id;
        } else {
          delete updated.location_id;
        }
        changed = true;
      }
      if (typeof v.description === 'string' && v.description.trim().length >= 12) {
        updated.description = v.description.trim().slice(0, 180);
        changed = true;
      }
    }

    if (changed) {
      fixed++;
      console.log(`  🔧 FIX    [${e.id}] ${e.date_start}..${e.date_end} -> ${updated.date_start}..${updated.date_end} | ${updated.title} (${v.reason})`);
    } else {
      kept++;
      console.log(`  ✅ KEEP   [${e.id}] ${updated.title} (${v.reason})`);
    }
    nextEvents.push(updated);
  }

  console.log(`[AI-EVENTS] Summary: keep=${kept}, fix=${fixed}, reject=${rejected}, total=${nextEvents.length}`);

  if (IS_DRY_RUN) {
    console.log('[AI-EVENTS] Dry run complete (no files written).');
    return;
  }

  nextEvents.sort((a, b) => String(a.date_start).localeCompare(String(b.date_start)));
  fs.writeFileSync(EVENTS_PATH, JSON.stringify(nextEvents, null, 2) + '\n', 'utf-8');
  blockedData.ids = Array.from(blockedIdSet).sort();
  fs.writeFileSync(BLOCKED_PATH, JSON.stringify(blockedData, null, 2) + '\n', 'utf-8');
  console.log('[AI-EVENTS] Updated app/data/events.json and app/data/blocked-event-urls.json.');
}

main().catch((err) => {
  console.error('[AI-EVENTS] Error (non-fatal):', err.message);
  process.exitCode = 0; // AI審査エラーでイベント収集ジョブ全体を落とさない
});
