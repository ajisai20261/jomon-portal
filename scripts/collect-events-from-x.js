/**
 * Jomon Portal - X List Event Auto Collector (Apify + Gemini)
 *
 * 処理フロー:
 * 1. Apify API 経由で X 公開リスト（X_LIST_URL）の最新投稿を取得
 * 2. 処理済みツイートID（app/data/processed-x-ids.json）をスキップ
 * 3. Gemini API で「開催日があるイベント・企画展・体験会・講座」だけを抽出＆構造化
 * 4. facilities.json を参照して location_id / prefecture / region を補完
 * 5. 終了済みの古いイベントを整理し、app/data/events.json を更新
 *
 * 環境変数:
 *   APIFY_TOKEN               : Apify API Token（必須 / --sample時は不要）
 *   X_LIST_URL                : X公開リストURL（例: https://x.com/i/lists/1234567890）
 *   APIFY_ACTOR_ID            : 任意（デフォルト: apidojo~tweet-scraper）
 *   GEMINI_API_KEY20261336    : Gemini API Key（または GEMINI_API_KEY）
 *   MAX_TWEETS                : 1回の取得上限（デフォルト: 30）
 *
 * ローカルテスト:
 *   node scripts/collect-events-from-x.js --dry-run --sample
 */

const fs = require('fs');
const path = require('path');

// .env.local があれば読み込む（ローカル実行用）
try {
  require('dotenv').config({ path: path.join(process.cwd(), '.env.local') });
} catch {
  // dotenv 未インストールでも環境変数から動作可能
}

const { GoogleGenerativeAI } = require('@google/generative-ai');

const DATA_DIR = path.join(__dirname, '..', 'app', 'data');
const EVENTS_PATH = path.join(DATA_DIR, 'events.json');
const FACILITIES_PATH = path.join(DATA_DIR, 'facilities.json');
const PROCESSED_IDS_PATH = path.join(DATA_DIR, 'processed-x-ids.json');

const ARGS = new Set(process.argv.slice(2));
const IS_DRY_RUN = ARGS.has('--dry-run');
const USE_SAMPLE = ARGS.has('--sample');

const APIFY_TOKEN = process.env.APIFY_TOKEN || '';
const X_LIST_URL = process.env.X_LIST_URL || '';
const APIFY_ACTOR_ID = process.env.APIFY_ACTOR_ID || 'apidojo~tweet-scraper';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY20261336 || process.env.GEMINI_API_KEY || '';
const MAX_TWEETS = Math.max(5, Math.min(100, Number(process.env.MAX_TWEETS) || 50));
const SEARCH_MAX_TWEETS = Math.max(5, Math.min(100, Number(process.env.SEARCH_MAX_TWEETS) || 40));
const DEFAULT_SEARCH_TERMS = [
  '縄文 企画展',
  '縄文 特別展',
  '縄文 見学会',
  '縄文 講座',
  '縄文 ワークショップ',
  '土偶 企画展',
  '貝塚 企画展',
];
const X_SEARCH_TERMS = process.env.X_SEARCH_TERMS
  ? process.env.X_SEARCH_TERMS.split('||').map((s) => s.trim()).filter(Boolean)
  : DEFAULT_SEARCH_TERMS;

const VALID_REGIONS = new Set([
  'Hokkaido',
  'Tohoku',
  'Kanto',
  'Chubu',
  'Kinki',
  'ChugokuShikoku',
  'KyushuOkinawa',
]);

const PREF_TO_REGION = {
  '北海道': 'Hokkaido',
  '青森県': 'Tohoku', '岩手県': 'Tohoku', '宮城県': 'Tohoku', '秋田県': 'Tohoku', '山形県': 'Tohoku', '福島県': 'Tohoku',
  '茨城県': 'Kanto', '栃木県': 'Kanto', '群馬県': 'Kanto', '埼玉県': 'Kanto', '千葉県': 'Kanto', '東京都': 'Kanto', '神奈川県': 'Kanto',
  '新潟県': 'Chubu', '富山県': 'Chubu', '石川県': 'Chubu', '福井県': 'Chubu', '山梨県': 'Chubu', '長野県': 'Chubu', '岐阜県': 'Chubu', '静岡県': 'Chubu', '愛知県': 'Chubu',
  '三重県': 'Kinki', '滋賀県': 'Kinki', '京都府': 'Kinki', '大阪府': 'Kinki', '兵庫県': 'Kinki', '奈良県': 'Kinki', '和歌山県': 'Kinki',
  '鳥取県': 'ChugokuShikoku', '島根県': 'ChugokuShikoku', '岡山県': 'ChugokuShikoku', '広島県': 'ChugokuShikoku', '山口県': 'ChugokuShikoku',
  '徳島県': 'ChugokuShikoku', '香川県': 'ChugokuShikoku', '愛媛県': 'ChugokuShikoku', '高知県': 'ChugokuShikoku',
  '福岡県': 'KyushuOkinawa', '佐賀県': 'KyushuOkinawa', '長崎県': 'KyushuOkinawa', '熊本県': 'KyushuOkinawa', '大分県': 'KyushuOkinawa', '宮崎県': 'KyushuOkinawa', '鹿児島県': 'KyushuOkinawa', '沖縄県': 'KyushuOkinawa',
};

function loadJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.warn(`[WARN] Failed to load ${filePath}:`, err.message);
    return fallback;
  }
}

function getSampleTweets() {
  return [
    {
      id: 'sample_tweet_001',
      url: 'https://x.com/sannai_maruyama/status/1900000000000000001',
      authorName: '三内丸山遺跡センター【公式】',
      authorHandle: 'sannai_maruyama',
      createdAt: new Date().toISOString(),
      text: '【冬の特別企画展のお知らせ】2026年12月12日(土)〜2027年2月28日(日)まで、特別企画展「北の縄文と冬の暮らし」を開催します！期間中は週末に土偶づくり体験ワークショップも実施。ぜひお越しください。',
    },
    {
      id: 'sample_tweet_002',
      url: 'https://x.com/kasori_kaizuka/status/1900000000000000002',
      authorName: '加曽利貝塚博物館',
      authorHandle: 'kasori_kaizuka',
      createdAt: new Date().toISOString(),
      text: 'おはようございます！本日の加曽利貝塚は快晴です。復元住居の茅葺き屋根が朝日に映えています。本日も9時より開館しております。',
    },
    {
      id: 'sample_tweet_003',
      url: 'https://x.com/kouko_kanagawa/status/2128778998163673178',
      authorName: '公益財団法人かながわ考古学財団',
      authorHandle: 'kouko_kanagawa',
      createdAt: '2026-12-04T09:10:00.000Z',
      text: '【門沢橋出土品整理室見学会のお知らせ！】\n整理室の見学ツアーと映画松本貴子監督『掘る女 縄文人の落とし物』にも登場した縄文時代の大集落である稲荷木遺跡を解説する講座及び遺物紹介を実施します。\n■開催日時：2027年1月23日（土）\n■参加費 無料\n■事前申込 必要（申込締切：2027年1月5日（火）まで）',
    },
  ];
}

function normalizeApifyItems(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      if (item.isRetweet === true) return null;
      const id = String(item.id || item.id_str || item.tweetId || '').trim();
      const text = String(item.text || item.fullText || item.full_text || '').trim();
      if (!id || !text || text.startsWith('RT @')) return null;

      const author = item.author || item.user || {};
      const authorHandle = String(author.userName || author.screen_name || item.authorHandle || '').trim();
      const authorName = String(author.name || item.authorName || authorHandle || '').trim();
      const url = String(
        item.url ||
          item.twitterUrl ||
          (authorHandle && id ? `https://x.com/${authorHandle}/status/${id}` : '')
      ).trim();
      const createdAt = String(item.createdAt || item.created_at || '').trim();

      return { id, url, authorName, authorHandle, createdAt, text };
    })
    .filter(Boolean);
}

async function callApifyActor(payload, label) {
  const endpoint = `https://api.apify.com/v2/acts/${encodeURIComponent(APIFY_ACTOR_ID)}/run-sync-get-dataset-items?token=${encodeURIComponent(APIFY_TOKEN)}&timeout=180`;
  console.log(`[APIFY:${label}] Calling ${APIFY_ACTOR_ID}...`);

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Apify API error (${label}, ${res.status}): ${errText.slice(0, 300)}`);
  }

  const items = await res.json();
  const rawCount = Array.isArray(items) ? items.length : 0;
  console.log(`[APIFY:${label}] Raw items: ${rawCount}`);
  if (rawCount > 0 && (!items[0].id && !items[0].id_str && !items[0].tweetId)) {
    console.log(`[APIFY:${label}] Sample raw item[0]:`, JSON.stringify(items[0]).slice(0, 300));
  }
  const normalized = normalizeApifyItems(items);
  console.log(`[APIFY:${label}] Retrieved ${normalized.length} non-RT tweet(s).`);
  return normalized;
}

/**
 * Apify 経由で X リスト + X キーワード検索の両方から最新投稿を取得してマージ
 */
async function fetchTweetsFromApify() {
  if (!APIFY_TOKEN) {
    throw new Error('APIFY_TOKEN が設定されていません');
  }

  const mergedMap = new Map();

  // 1. X 公開リストから取得
  if (X_LIST_URL) {
    try {
      const listTweets = await callApifyActor(
        {
          startUrls: [X_LIST_URL],
          maxItems: MAX_TWEETS,
          sort: 'Latest',
        },
        'LIST'
      );
      for (const t of listTweets) mergedMap.set(t.id, t);
    } catch (err) {
      console.warn('[APIFY:LIST] Failed:', err.message);
    }
  } else {
    console.warn('[APIFY:LIST] X_LIST_URL が未設定のためリスト取得をスキップします。');
  }

  // 2. X キーワード検索から取得（リスト未登録アカウントや取りこぼし補完）
  if (X_SEARCH_TERMS.length > 0) {
    try {
      const searchTweets = await callApifyActor(
        {
          searchTerms: X_SEARCH_TERMS,
          maxItems: SEARCH_MAX_TWEETS,
          sort: 'Latest',
          tweetLanguage: 'ja',
        },
        'SEARCH'
      );
      for (const t of searchTweets) {
        if (!mergedMap.has(t.id)) mergedMap.set(t.id, t);
      }
    } catch (err) {
      console.warn('[APIFY:SEARCH] Failed (continuing with list results):', err.message);
    }
  }

  return Array.from(mergedMap.values());
}

function extractJsonArray(rawText) {
  const cleaned = String(rawText || '')
    .replace(/```(?:json)?\s*/gi, '')
    .replace(/```\s*$/g, '')
    .trim();
  const match = cleaned.match(/\[[\s\S]*\]/);
  if (!match) return [];
  try {
    const parsed = JSON.parse(match[0]);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('[GEMINI] JSON parse failed:', err.message);
    return [];
  }
}

/**
 * ルールベース（無料・API不要）で X 投稿からイベント情報を抽出
 */
function extractRawDates(text, refDate = new Date()) {
  const results = [];
  const clean = String(text || '').replace(/[０-９]/g, (s) =>
    String.fromCharCode(s.charCodeAt(0) - 0xfee0)
  );

  // パターン1: YYYY年M月D日 / YYYY/M/D / YYYY.M.D
  const fullRe = /(20\d{2})\s*[年\/.\-]\s*(\d{1,2})\s*[月\/.\-]\s*(\d{1,2})\s*日?/g;
  let m;
  while ((m = fullRe.exec(clean)) !== null) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      results.push(`${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
  }

  // パターン2: M月D日（年省略）
  if (results.length === 0) {
    const mdRe = /(\d{1,2})\s*月\s*(\d{1,2})\s*日/g;
    const curYear = refDate.getFullYear();
    const curMonth = refDate.getMonth() + 1;
    while ((m = mdRe.exec(clean)) !== null) {
      const mo = Number(m[1]);
      const d = Number(m[2]);
      if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        // 例: 12月に「1月」「2月」とあれば翌年扱い
        const y = curMonth >= 10 && mo <= 3 ? curYear + 1 : curYear;
        results.push(`${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
      }
    }
  }

  return Array.from(new Set(results)).sort();
}

function parseDatesFromText(text, refDate = new Date()) {
  const lines = String(text || '').split(/\r?\n/);

  // 1. 「開催日時」「開催期間」「会期」「日程」など明示的な開催行を最優先
  const eventDateLines = lines.filter((line) =>
    /開催日|開催期間|会期|日時|日程|実施日/.test(line) && !/締切|締め切り|申込期間|応募期間/.test(line)
  );
  if (eventDateLines.length > 0) {
    const primary = extractRawDates(eventDateLines.join('\n'), refDate);
    if (primary.length > 0) return primary;
  }

  // 2. 申込締切・応募締切の記述を除去してから日付抽出
  const withoutDeadlines = String(text || '')
    .replace(/[（(][^）)]*(?:締切|締め切り|必着|申込|応募)[^）)]*[）)]/g, ' ')
    .split(/\r?\n/)
    .filter((line) => !/(?:申込締切|応募締切|締め切り|締切|必着|申込期間|応募期間)/.test(line))
    .join('\n');

  const cleanedDates = extractRawDates(withoutDeadlines, refDate);
  if (cleanedDates.length > 0) return cleanedDates;

  // 3. それでも取れない場合のみ全文から抽出
  return extractRawDates(text, refDate);
}

function detectCategory(text) {
  if (/特別展|企画展|展覧会|テーマ展|ミニ展示/.test(text)) return '企画展';
  if (/ワークショップ|体験|づくり|作り|教室/.test(text)) return '体験イベント';
  if (/講演|講座|シンポジウム|セミナー|トーク|解説会/.test(text)) return '講演会';
  if (/現地説明会|見学会|発掘/.test(text)) return '現地説明会';
  return 'イベント';
}

const HIRAGANA_PREF_MAP = {
  'かながわ': '神奈川県',
  'ほっかいどう': '北海道',
  'あおもり': '青森県',
  'いわて': '岩手県',
  'みやぎ': '宮城県',
  'あきた': '秋田県',
  'やまがた': '山形県',
  'ふくしま': '福島県',
  'いばらき': '茨城県',
  'とちぎ': '栃木県',
  'ぐんま': '群馬県',
  'さいたま': '埼玉県',
  'ちば': '千葉県',
  'とうきょう': '東京都',
  'にいがた': '新潟県',
  'とやま': '富山県',
  'いしかわ': '石川県',
  'ふくい': '福井県',
  'やまなし': '山梨県',
  'ながの': '長野県',
  'ぎふ': '岐阜県',
  'しずおか': '静岡県',
  'あいち': '愛知県',
  'みえ': '三重県',
  'しが': '滋賀県',
  'きょうと': '京都府',
  'おおさか': '大阪府',
  'ひょうご': '兵庫県',
  'なら': '奈良県',
  'わかやま': '和歌山県',
  'とっとり': '鳥取県',
  'しまね': '島根県',
  'おかやま': '岡山県',
  'ひろしま': '広島県',
  'やまぐち': '山口県',
  'とくしま': '徳島県',
  'かがわ': '香川県',
  'えひめ': '愛媛県',
  'こうち': '高知県',
  'ふくおか': '福岡県',
  'さが': '佐賀県',
  'ながさき': '長崎県',
  'くまもと': '熊本県',
  'おおいた': '大分県',
  'みやざき': '宮崎県',
  'かごしま': '鹿児島県',
  'おきなわ': '沖縄県',
};

function detectPrefecture(text) {
  for (const pref of Object.keys(PREF_TO_REGION)) {
    if (text.includes(pref)) return pref;
    const short = pref.replace(/[都府県]$/, '');
    if (short.length >= 2 && text.includes(short)) return pref;
  }
  for (const [hira, pref] of Object.entries(HIRAGANA_PREF_MAP)) {
    if (text.includes(hira)) return pref;
  }
  return '';
}

function extractTitleFromTweet(text, authorName) {
  const noUrl = String(text || '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/#\S+/g, '')
    .trim();

  // 1. 冒頭の【...】が具体的なイベント名（見学会/企画展/講座等）を含む場合は最優先
  const sumi = noUrl.match(/【([^】]{4,45})】/);
  if (sumi) {
    const cleanedSumi = sumi[1]
      .replace(/(?:の)?(?:お知らせ|ご案内|開催のご案内|開催のお知らせ|参加者募集|募集)[！!]*$/g, '')
      .replace(/[！!]+$/g, '')
      .trim();
    const isGeneric = /^(?:公式|お知らせ|ご案内|告知|募集|冬の特別企画展|特別企画展|企画展|イベント)$/.test(cleanedSumi);
    if (cleanedSumi.length >= 4 && !isGeneric && !/^(?:お知らせ|ご案内|告知|募集)/.test(cleanedSumi)) {
      return cleanedSumi;
    }
  }

  // 2. 「...」や『...』のイベント名（映画タイトル引用を避けるため「映画...『』」は除外）
  const withoutMovieQuote = noUrl.replace(/映画[^『「\n]{0,20}[『「][^』」]+[』」]/g, '');
  const bracket = withoutMovieQuote.match(/[「『]([^」』]{4,45})[」』]/);
  if (bracket) return bracket[1].trim();

  const firstLine = noUrl.split(/\r?\n/).map((s) => s.trim()).find((s) => s.length >= 4);
  if (firstLine) return firstLine.slice(0, 55);
  return `${authorName || '縄文施設'}のイベント`;
}

const JOMON_TEXT_RE =
  /縄文|土偶|遮光器|火焔型|火焔土器|貝塚|環状列石|ストーンサークル|周堤墓|環状木柱列|黒曜石|打製石器|磨製石器|石鏃|石棒|竪穴住居|竪穴建物|亀ヶ岡|三内丸山|加曽利|尖石|井戸尻|是川|大湯|御所野|小牧野|伊勢堂岱|北黄金|垣ノ島|大船遺跡|キウス|真脇|なじょもん|じょーもぴあ|JOMON|jomon/i;

const JOMON_DEDICATED_AUTHOR_RE =
  /縄文|貝塚|環状列石|三内丸山|尖石|井戸尻|是川|亀ヶ岡|加曽利|大湯|御所野|小牧野|伊勢堂岱|真脇|なじょもん|じょーもぴあ|JOMON/i;

const NON_JOMON_ERA_RE =
  /弥生時代|古墳時代|古墳|埴輪|はにわ|飛鳥時代|奈良時代|平安時代|鎌倉時代|室町時代|戦国|織田信長|豊臣秀吉|徳川家康|江戸時代|浮世絵|幕末|明治|大正|昭和|平成|現代アート|刀剣|日本刀|甲冑|鎧兜|仏像|仏教美術|茶道具|書道展|写真展|鉄道|恐竜|昆虫|植物園/;

function isJomonRelatedTweet(tweet) {
  const text = String(tweet.text || '');
  const author = String(tweet.authorName || '');

  // 本文に直接「縄文」系の明確なキーワードがあれば採用
  if (JOMON_TEXT_RE.test(text)) {
    return true;
  }

  // 縄文専門の施設アカウントであっても、明確に他時代・別ジャンルのみの内容なら除外
  if (JOMON_DEDICATED_AUTHOR_RE.test(author) && !NON_JOMON_ERA_RE.test(text)) {
    return true;
  }

  return false;
}

function extractEventsRuleBased(tweets, facilities) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const eventKeywordRe =
    /企画展|特別展|展覧会|テーマ展|ワークショップ|体験|づくり|作り|教室|講演|講座|シンポジウム|セミナー|ギャラリートーク|トーク|解説会|現地説明会|見学会|イベント|まつり|祭り|フェスタ|開催|募集/;
  const excludeRe = /休館日のお知らせ|臨時休館|本日.*開館|おはようございます/;

  const extracted = [];

  for (const t of tweets) {
    const text = String(t.text || '');
    if (!isJomonRelatedTweet(t)) continue;
    if (!eventKeywordRe.test(text)) continue;
    if (excludeRe.test(text) && !/企画展|特別展|体験|講座|講演|ワークショップ/.test(text)) {
      continue;
    }

    const dates = parseDatesFromText(text);
    if (dates.length === 0) continue;

    const dateStart = dates[0];
    const dateEnd = dates[dates.length - 1];
    if (dateEnd < todayStr) continue;

    // 施設マッチング
    const combined = `${t.authorName} ${text}`;
    const matched = facilities.find((f) => {
      const bare = f.name.replace(/^特別史跡[\s　]*|^国指定史跡[\s　]*|^国史跡[\s　]*|^史跡[\s　]*/, '');
      return combined.includes(f.name) || (bare.length >= 3 && combined.includes(bare));
    });

    const prefecture = matched?.prefecture || detectPrefecture(combined);
    const desc = text
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);

    extracted.push({
      tweet_id: t.id,
      title: extractTitleFromTweet(text, matched?.name || t.authorName),
      date_start: dateStart,
      date_end: dateEnd,
      facility_name: matched?.name || t.authorName || '縄文関連施設',
      prefecture,
      category: detectCategory(text),
      description: desc,
      url: t.url,
    });
  }

  return extracted;
}

/**
 * Gemini を使って投稿群からイベント情報だけを抽出・構造化（失敗時は無料ルールベースへ自動フォールバック）
 */
async function extractEventsWithGemini(tweets, facilities) {
  if (tweets.length === 0) return [];
  if (!GEMINI_API_KEY) {
    console.log('[X-EVENTS] GEMINI_API_KEY 未設定のため、無料ルールベース抽出を使用します。');
    return extractEventsRuleBased(tweets, facilities);
  }

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

    const todayStr = new Date().toISOString().slice(0, 10);
    const facilityHints = facilities
      .map((f) => `${f.id}:${f.name}(${f.prefecture})`)
      .join(', ');

    const tweetListText = tweets
      .map(
        (t, i) =>
          `[${i + 1}] tweet_id=${t.id}\n投稿者: ${t.authorName} (@${t.authorHandle})\n投稿日: ${t.createdAt}\nURL: ${t.url}\n本文: ${t.text}`
      )
      .join('\n\n---\n\n');

    const prompt = `あなたは日本の縄文遺跡・博物館のイベント情報を整理する編集者です。
今日は ${todayStr} です。
以下のX（Twitter）投稿一覧から、**「企画展・特別展・講演会・ワークショップ・体験会・現地説明会など、具体的な開催日（または期間）があるイベント告知」だけ**を抽出してください。

【除外する投稿】
- 縄文時代・縄文文化に関係のないイベント（弥生・古墳・戦国・江戸・幕末・近代・現代アート・仏像・刀剣・恐竜など他時代や別ジャンルの展示・イベント）
- 単なる挨拶、開館/休館案内、天気、日常のつぶやき、グッズ紹介、過去の振り返り報告
- 開催日が特定できないもの
- すでに開催終了しているイベント（終了日が ${todayStr} より前のもの）

【出力形式】
JSON配列のみを返してください（説明文やマークダウン装飾は不要）。該当イベントが0件なら \`[]\` を返してください。
各要素のフォーマット:
{
  "tweet_id": "元のtweet_id",
  "title": "イベント名（簡潔でわかりやすく）",
  "date_start": "YYYY-MM-DD",
  "date_end": "YYYY-MM-DD（単日イベントなら date_start と同じか省略）",
  "facility_name": "開催施設・博物館名",
  "prefecture": "都道府県名（例: 青森県）",
  "category": "企画展 | 特別展 | ワークショップ | 講演会 | 体験イベント | 現地説明会 のいずれか",
  "description": "100文字以内の簡潔な概要",
  "url": "元のX投稿URL"
}

【参考：ポータル掲載施設一覧】
${facilityHints.slice(0, 3500)}

【X投稿一覧】
${tweetListText}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return extractJsonArray(responseText);
  } catch (err) {
    console.warn(`[X-EVENTS] Gemini API unavailable (${err.status || err.message}). Falling back to free rule-based extractor.`);
    return extractEventsRuleBased(tweets, facilities);
  }
}

function matchFacility(eventObj, facilities) {
  const fName = String(eventObj.facility_name || '').trim();
  if (!fName) return null;
  return (
    facilities.find((f) => f.name.includes(fName) || fName.includes(f.name.replace(/^特別史跡[\s　]*|^国指定史跡[\s　]*|^国史跡[\s　]*|^史跡[\s　]*/, ''))) ||
    null
  );
}

function isValidIsoDate(str) {
  return typeof str === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(str);
}

function detectRegionFallback(text) {
  if (/北海道/.test(text)) return 'Hokkaido';
  if (/東北|青森|岩手|宮城|秋田|山形|福島/.test(text)) return 'Tohoku';
  if (/九州|沖縄|福岡|佐賀|長崎|熊本|大分|宮崎|鹿児島/.test(text)) return 'KyushuOkinawa';
  if (/中国|四国|鳥取|島根|岡山|広島|山口|徳島|香川|愛媛|高知/.test(text)) return 'ChugokuShikoku';
  if (/近畿|関西|三重|滋賀|京都|大阪|兵庫|奈良|和歌山/.test(text)) return 'Kinki';
  if (/中部|北陸|甲信越|新潟|富山|石川|福井|山梨|長野|岐阜|静岡|愛知/.test(text)) return 'Chubu';
  return 'Kanto';
}

function normalizeEvent(raw, facilities) {
  if (!raw || !raw.title || !isValidIsoDate(raw.date_start)) return null;

  const matched = matchFacility(raw, facilities);
  const prefecture = String(raw.prefecture || matched?.prefecture || '').trim();
  const combinedForRegion = `${raw.facility_name || ''} ${prefecture} ${raw.description || ''}`;
  const region =
    (matched?.region && VALID_REGIONS.has(matched.region) ? matched.region : null) ||
    PREF_TO_REGION[prefecture] ||
    detectRegionFallback(combinedForRegion);

  const dateStart = raw.date_start;
  const dateEnd = isValidIsoDate(raw.date_end) ? raw.date_end : dateStart;

  return {
    id: `evt-x-${raw.tweet_id || Date.now()}`,
    title: String(raw.title).trim().slice(0, 100),
    date_start: dateStart,
    date_end: dateEnd,
    ...(matched?.id ? { location_id: matched.id } : {}),
    facility_name: String(raw.facility_name || matched?.name || '').trim(),
    prefecture,
    region,
    url: String(raw.url || matched?.url || '').trim(),
    category: String(raw.category || 'イベント').trim(),
    description: String(raw.description || '').trim().slice(0, 200),
    source: 'x',
  };
}

function pruneExpiredEvents(events) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7); // 終了から7日過ぎたイベントを削除
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  return events.filter((e) => {
    const end = e.date_end || e.date_start;
    if (!isValidIsoDate(end)) return true;
    return end >= cutoffStr;
  });
}

async function main() {
  console.log(`[X-EVENTS] Start (dryRun=${IS_DRY_RUN}, sample=${USE_SAMPLE})`);

  const facilities = loadJsonSafe(FACILITIES_PATH, []);
  const existingEvents = loadJsonSafe(EVENTS_PATH, []);
  const processedIdsArr = loadJsonSafe(PROCESSED_IDS_PATH, []);
  const processedIds = new Set(Array.isArray(processedIdsArr) ? processedIdsArr : []);

  const tweets = USE_SAMPLE ? getSampleTweets() : await fetchTweetsFromApify();
  console.log(`[X-EVENTS] Fetched ${tweets.length} tweets.`);

  const newTweets = USE_SAMPLE ? tweets : tweets.filter((t) => !processedIds.has(t.id));
  console.log(`[X-EVENTS] Unprocessed tweets: ${newTweets.length}`);

  let extracted = [];
  if (newTweets.length > 0) {
    extracted = await extractEventsWithGemini(newTweets, facilities);
    console.log(`[X-EVENTS] Gemini extracted ${extracted.length} event(s).`);
  }

  const normalizedNew = extracted
    .map((item) => normalizeEvent(item, facilities))
    .filter(Boolean);

  // 重複排除（同一ID または 同一施設+同一開始日+同一タイトル）
  const existingKeys = new Set(
    existingEvents.map((e) => `${e.facility_name}|${e.date_start}|${e.title}`)
  );
  const existingIds = new Set(existingEvents.map((e) => e.id));

  const added = [];
  for (const ev of normalizedNew) {
    const key = `${ev.facility_name}|${ev.date_start}|${ev.title}`;
    if (existingIds.has(ev.id) || existingKeys.has(key)) continue;
    existingIds.add(ev.id);
    existingKeys.add(key);
    added.push(ev);
  }

  const merged = pruneExpiredEvents([...added, ...existingEvents]);
  merged.sort((a, b) => String(a.date_start).localeCompare(String(b.date_start)));

  console.log(`[X-EVENTS] Added: ${added.length}, Total after pruning: ${merged.length}`);
  if (added.length > 0) {
    console.log('[X-EVENTS] Newly added events:');
    console.log(JSON.stringify(added, null, 2));
  }

  if (IS_DRY_RUN) {
    console.log('[X-EVENTS] Dry run complete (no files written).');
    return;
  }

  // 処理済みツイートIDを最大500件まで保持
  for (const t of newTweets) processedIds.add(t.id);
  const updatedProcessed = Array.from(processedIds).slice(-500);

  fs.writeFileSync(EVENTS_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf-8');
  fs.writeFileSync(PROCESSED_IDS_PATH, JSON.stringify(updatedProcessed, null, 2) + '\n', 'utf-8');
  console.log('[X-EVENTS] Updated events.json and processed-x-ids.json successfully.');
}

main().catch((err) => {
  console.error('[X-EVENTS] Fatal error:', err);
  process.exit(1);
});
