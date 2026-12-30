/**
 * Jomon Portal - Free Official Sites & Google News RSS Event Collector
 *
 * 完全無料・回数制限なしで全国の縄文イベントを自動収集します。
 * ソース1: app/data/facilities.json の全84施設公式URL + 追加監視公式URL（世界遺産公式・考古学財団等）
 * ソース2: Google News RSS（縄文イベント系クエリ）
 *
 * 使い方:
 *   node scripts/collect-events-from-web.js            # 収集して app/data/events.json を更新
 *   node scripts/collect-events-from-web.js --dry-run  # 書き込まずに結果だけ表示
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'app', 'data');
const EVENTS_PATH = path.join(DATA_DIR, 'events.json');
const FACILITIES_PATH = path.join(DATA_DIR, 'facilities.json');
const BLOCKED_URLS_PATH = path.join(DATA_DIR, 'blocked-event-urls.json');

const IS_DRY_RUN = process.argv.includes('--dry-run');
const CONCURRENCY = 8;
const FETCH_TIMEOUT_MS = 10000;
const USER_AGENT =
  'Mozilla/5.0 (compatible; JomonPortalBot/1.0; +https://www.jomon-portal.jp/)';

const EXTRA_OFFICIAL_SOURCES = [
  {
    id: null,
    name: '北海道・北東北の縄文遺跡群（世界遺産公式）',
    prefecture: '青森県',
    region: 'Tohoku',
    url: 'https://jomon-japan.jp/event/',
    jomonDedicated: true,
  },
  {
    id: null,
    name: '北海道・北東北の縄文遺跡群（世界遺産公式ニュース）',
    prefecture: '青森県',
    region: 'Tohoku',
    url: 'https://jomon-japan.jp/news/',
    jomonDedicated: true,
  },
  {
    id: null,
    name: '北海道博物館',
    prefecture: '北海道',
    region: 'Hokkaido',
    url: 'https://www.hm.pref.hokkaido.lg.jp/',
    jomonDedicated: false,
  },
  {
    id: null,
    name: '岩手県立博物館',
    prefecture: '岩手県',
    region: 'Tohoku',
    url: 'https://iwapmus.jp/',
    jomonDedicated: false,
  },
  {
    id: null,
    name: '福島県文化財センター白河館 まほろん',
    prefecture: '福島県',
    region: 'Tohoku',
    url: 'https://www.fcp.or.jp/mahoron/',
    jomonDedicated: false,
  },
  {
    id: null,
    name: '山形県立博物館',
    prefecture: '山形県',
    region: 'Tohoku',
    url: 'https://www.yamagata-museum.jp/',
    jomonDedicated: false,
  },
  {
    id: null,
    name: '東京都埋蔵文化財センター',
    prefecture: '東京都',
    region: 'Kanto',
    url: 'https://www.tef.or.jp/maibun/',
    jomonDedicated: false,
  },
  {
    id: null,
    name: '公益財団法人かながわ考古学財団',
    prefecture: '神奈川県',
    region: 'Kanto',
    url: 'https://www.koukogakuzaidan.or.jp/',
    jomonDedicated: false,
  },
  {
    id: null,
    name: '新潟県立歴史博物館',
    prefecture: '新潟県',
    region: 'Chubu',
    url: 'https://nbz.or.jp/',
    jomonDedicated: false,
  },
  {
    id: null,
    name: '長野県立歴史館',
    prefecture: '長野県',
    region: 'Chubu',
    url: 'https://www.npmh.net/',
    jomonDedicated: false,
  },
  {
    id: null,
    name: '石川県埋蔵文化財センター',
    prefecture: '石川県',
    region: 'Chubu',
    url: 'https://www.ishikawa-maibun.jp/',
    jomonDedicated: false,
  },
];

const GOOGLE_NEWS_QUERIES = [
  '縄文 (企画展 OR 特別展 OR 展覧会)',
  '縄文 (ワークショップ OR 体験 OR 見学会 OR 講座)',
  '(土偶 OR 火焔型土器 OR 環状列石) (企画展 OR 特別展 OR 展覧会)',
  '埋蔵文化財センター 縄文 (企画展 OR 特別展 OR 速報展)',
  '("発掘された日本列島" OR "縄文カード" OR "縄文まつり" OR "縄文ツアー")',
  '(博物館 OR 遺跡) ("土器づくり" OR "火おこし" OR "現地説明会") 縄文',
  'site:prtimes.jp 縄文 (特別展 OR 企画展 OR 展覧会 OR 博物館 OR 資料館) when:30d',
  'site:prtimes.jp (縄文 OR 土偶 OR 環状列石) (イベント OR 体験 OR ワークショップ OR 公開) -貝塚市 when:30d',
];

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

const JOMON_TEXT_RE =
  /縄文|土偶|遮光器|火焔型|火焔土器|貝塚|環状列石|ストーンサークル|周堤墓|環状木柱列|黒曜石|打製石器|磨製石器|石鏃|石棒|竪穴住居|竪穴建物|亀ヶ岡|三内丸山|加曽利|尖石|井戸尻|是川|大湯|御所野|小牧野|伊勢堂岱|北黄金|垣ノ島|大船遺跡|キウス|真脇|なじょもん|じょーもぴあ|JOMON|jomon/i;

const JOMON_DEDICATED_SITE_RE =
  /縄文|貝塚|環状列石|三内丸山|尖石|井戸尻|是川|亀ヶ岡|加曽利|大湯|御所野|小牧野|伊勢堂岱|真脇|なじょもん|じょーもぴあ|釈迦堂|平出|入江|高砂|二ツ森|桜町|寺野東|勝坂|上高津|飛ノ台|福井洞窟|JOMON/i;

const NON_JOMON_ERA_RE =
  /弥生|古墳時代|古墳|埴輪|はにわ|飛鳥時代|奈良時代|平安時代|鎌倉時代|室町時代|中世|近世|戦国|城跡|城址|山城|お城|は城だった|武士|合戦|織田信長|豊臣秀吉|徳川家康|江戸時代|浮世絵|幕末|明治|大正|昭和|平成|現代アート|刀剣|日本刀|甲冑|鎧兜|仏像|仏教美術|茶道具|書道展|写真展|小学校|中学校|高校|鉄道|恐竜|昆虫|植物園|プラネタリウム|確定申告|議会|選挙|水道|ごみ|子育て|予防接種|ふるさと納税|クラウドファンディング|サウナ|コスメ|不動産|賃貸/;

const EVENT_KEYWORD_RE =
  /企画展|特別展|展覧会|テーマ展|ミニ展|速報展|ワークショップ|体験|づくり|作り|教室|講演|講座|シンポジウム|セミナー|ギャラリートーク|トーク|解説会|現地説明会|見学会|イベント|まつり|祭り|フェスタ|ナイトミュージアム/;

const ARCHAEOLOGY_CONTEXT_RE =
  /縄文|土偶|土器|石器|貝塚|環状列石|遺跡|考古|埋蔵文化財|史跡|竪穴|火焔|黒曜石|勾玉|土鈴|耳飾り|博物館|資料館|歴史館|JOMON/i;

const EXCLUDE_TITLE_RE =
  /休館日|臨時休館|年末年始|開館時間|利用案内|アクセス|お問い合わせ|プライバシー|サイトマップ|入札|採用|募集要項|職員|アンケート|ボランティア募集|友の会|よくある質問|トップページ|トップ$|ホーム|メニュー|一覧|アーカイブ|過去の|【終了】|\[終了\]|終了しました|終了した|終了いたしました|開催終了|展示終了|会期終了|開催しました|開催いたしました|行いました|実施しました|開催報告|実施報告|これからの|カレンダー|年間予定|体験コーナー|体験メニュー|イベント情報|イベント案内|イベント・新着|イベント・教室|企画展情報|展示案内|催し物|調査室から|ブログ|だより|レポート|活動報告|展示風景|ユーザー投稿|POSTS【|行ってきた|観てきた|見てきた|訪問記|鑑賞記|フォトレポ|まちづくり|市民活動|イルミネーション|クリスマス|菜の花まつり|桜まつり|花まつり|紅葉まつり|花火大会|マラソン|物産展|事業承継|経営支援|PDF|ダウンロード|令和[0-5]年|202[0-4](?:年|[.\/\-]\d{1,2})/;

// 手動＆AI自動除外リスト（終了済みの誤収集・ユーザー投稿レポート等が翌日の自動収集で復活するのを防止）
const BLOCKED_EVENT_IDS = new Set([
  'evt-rss-92eaba91d6a5', // パークホテル東京、松山賢展 展示風景（終了済みユーザー投稿）
]);
const BLOCKED_URL_RE = /artagenda\.jp\/moromoro\/artblogs\/|\/(201\d|202[0-4])\/|article-back\.php/i;

function loadBlockedSet() {
  const data = loadJsonSafe(BLOCKED_URLS_PATH, { urls: [], ids: [] });
  const urls = new Set(Array.isArray(data.urls) ? data.urls : Object.keys(data.urls || {}));
  const ids = new Set([...BLOCKED_EVENT_IDS, ...(Array.isArray(data.ids) ? data.ids : [])]);
  return { urls, ids };
}

function loadJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function stripTags(html) {
  return decodeHtmlEntities(
    String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|tr|h[1-6]|dt|dd|section|article)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t\r\f\v]+/g, ' ')
    .replace(/\n\s+/g, '\n')
    .trim();
}

function normalizeDigitsAndEra(text) {
  let clean = String(text || '').replace(/[０-９]/g, (s) =>
    String.fromCharCode(s.charCodeAt(0) - 0xfee0)
  );
  // 和暦（令和 / 平成 / 昭和）を西暦に変換（平成・昭和の過去日付が翌年扱いされるバグを防止）
  clean = clean.replace(/(?:令和|R)\s*(\d{1,2})\s*年/g, (_, n) => `${2018 + Number(n)}年`);
  clean = clean.replace(/(?:令和|R)\s*(\d{1,2})\s*[.\/\-]\s*(\d{1,2})\s*[.\/\-]\s*(\d{1,2})/g, (_, n, mo, d) => `${2018 + Number(n)}年${mo}月${d}日`);
  clean = clean.replace(/(?:平成|H)\s*(\d{1,2})\s*年/g, (_, n) => `${1988 + Number(n)}年`);
  clean = clean.replace(/(?:昭和|S)\s*(\d{1,2})\s*年/g, (_, n) => `${1925 + Number(n)}年`);
  return clean;
}

function extractRawDates(text, refDate = new Date()) {
  const results = [];
  const clean = normalizeDigitsAndEra(text);
  const curYear = refDate.getFullYear();
  const curMonth = refDate.getMonth() + 1;

  // 1. YYYY年M月D日 / YYYY/M/D / YYYY.M.D（過去の西暦も正確に拾うことで、2023/2024年の日付が翌年扱いされるバグを防止）
  const fullRe = /(19\d\d|20\d\d)\s*[年\/.\-]\s*(\d{1,2})\s*[月\/.\-]\s*(\d{1,2})\s*日?/g;
  let m;
  let lastYear = null;
  while ((m = fullRe.exec(clean)) !== null) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      lastYear = y;
      results.push(`${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
  }

  // 2. 範囲の終了日などで年省略「〜M月D日」がある場合を補完
  const rangeEndRe = /[〜～~\-－ーから]\s*(?:(\d{1,2})\s*月\s*)?(\d{1,2})\s*日/g;
  if (results.length > 0) {
    const firstParts = results[0].split('-').map(Number);
    while ((m = rangeEndRe.exec(clean)) !== null) {
      const mo = m[1] ? Number(m[1]) : firstParts[1];
      const d = Number(m[2]);
      if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        let y = lastYear || firstParts[0];
        if (mo < firstParts[1]) y += 1; // 年跨ぎ
        results.push(`${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
      }
    }
  }

  // 3. 西暦が全くない場合のみ M月D日 を抽出
  if (results.length === 0) {
    const mdRe = /(\d{1,2})\s*月\s*(\d{1,2})\s*日/g;
    while ((m = mdRe.exec(clean)) !== null) {
      const mo = Number(m[1]);
      const d = Number(m[2]);
      if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        const y = curMonth >= 10 && mo <= 4 ? curYear + 1 : curYear;
        results.push(`${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
      }
    }
  }

  return Array.from(new Set(results)).sort();
}

function parseEventDates(text, refDate = new Date()) {
  const lines = String(text || '').split(/\r?\n/);

  // 開催日時・会期の行を最優先
  const primaryLines = lines.filter(
    (line) =>
      /開催日|開催期間|会期|日時|日程|実施日|展示期間/.test(line) &&
      !/締切|締め切り|必着|申込期間|応募期間|更新日|公開日|掲載日|休館|休業|年末年始|元日|元旦/.test(line)
  );
  if (primaryLines.length > 0) {
    const dates = extractRawDates(primaryLines.join('\n'), refDate);
    if (dates.length > 0) return dates;
  }

  // 締切・更新日・休館日などのノイズ行を除去して抽出
  const filtered = String(text || '')
    .replace(/[（(][^）)]*(?:締切|締め切り|必着|申込|応募|更新|公開|休館|休業|年末年始|元日|元旦)[^）)]*[）)]/g, ' ')
    .split(/\r?\n/)
    .filter(
      (line) =>
        !/(?:申込締切|応募締切|締め切り|締切|必着|更新日|公開日|掲載日|最終更新|休館|休業|年末年始|元日|元旦|12月2[89]日|12月3[01]日|12\/2[89]|12\/3[01]|1月1日|1\/1)/.test(
          line
        )
    )
    .join('\n');

  return extractRawDates(filtered, refDate);
}

function detectCategory(text) {
  if (/特別展|企画展|展覧会|テーマ展|ミニ展|速報展|発掘された日本列島/.test(text)) return '企画展';
  if (/スタンプラリー|縄文カード|ラリー|まつり|祭り|フェスタ|ナイトツアー|ツアー/.test(text)) return 'ラリー・ツアー';
  if (/ワークショップ|体験|づくり|作り|教室/.test(text)) return '体験イベント';
  if (/講演|講座|シンポジウム|セミナー|トーク|解説会/.test(text)) return '講演会';
  if (/現地説明会|見学会|発掘/.test(text)) return '現地説明会';
  return 'イベント';
}

function detectPrefecture(text) {
  for (const pref of Object.keys(PREF_TO_REGION)) {
    if (text.includes(pref)) return pref;
    const short = pref.replace(/[都府県]$/, '');
    if (short.length >= 2 && text.includes(short)) return pref;
  }
  return '';
}

function detectRegionFallback(text) {
  if (/北海道/.test(text)) return 'Hokkaido';
  if (/東北|青森|岩手|宮城|秋田|山形|福島/.test(text)) return 'Tohoku';
  if (/九州|沖縄|福岡|佐賀|長崎|熊本|大分|宮崎|鹿児島|沖縄/.test(text)) return 'KyushuOkinawa';
  if (/中国|四国|鳥取|島根|岡山|広島|山口|徳島|香川|愛媛|高知/.test(text)) return 'ChugokuShikoku';
  if (/近畿|関西|三重|滋賀|京都|大阪|兵庫|奈良|和歌山/.test(text)) return 'Kinki';
  if (/中部|北陸|甲信越|新潟|富山|石川|福井|山梨|長野|岐阜|静岡|愛知/.test(text)) return 'Chubu';
  return 'Kanto';
}

async function fetchTextSmart(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ja,en;q=0.8',
      },
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (/pdf|image|octet-stream|zip/i.test(contentType)) return null;

    const buf = Buffer.from(await res.arrayBuffer());
    const charsetMatch = contentType.match(/charset=([^\s;]+)/i);
    let charset = charsetMatch ? charsetMatch[1].toLowerCase() : '';
    if (!charset) {
      const headLatin = buf.slice(0, 2048).toString('latin1');
      const metaMatch = headLatin.match(/charset=["']?([a-zA-Z0-9_\-]+)/i);
      if (metaMatch) charset = metaMatch[1].toLowerCase();
    }

    let html;
    if (charset.includes('shift_jis') || charset.includes('shift-jis') || charset.includes('sjis') || charset === 'x-sjis') {
      html = new TextDecoder('shift_jis').decode(buf);
    } else if (charset.includes('euc-jp')) {
      html = new TextDecoder('euc-jp').decode(buf);
    } else {
      html = buf.toString('utf-8');
    }
    return { html, finalUrl: res.url || url };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function resolveUrl(base, href) {
  try {
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return '';
    }
    return new URL(href, base).href;
  } catch {
    return '';
  }
}

function cleanEventTitle(raw) {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .replace(/^\s*202\d(?:\s*年\s*|[.\/\-])\d{1,2}(?:\s*月\s*|[.\/\-])\d{1,2}\s*日?(?:\s*(?:更新|公開|掲載))?\s*(?:-->|→|[-:：])?\s*/g, '')
    .replace(/^(?:詳細はこちら|展覧会\s*開催中|予告\s*企画展示|イベント|お知らせ)\s+/g, '')
    .replace(/^(?:【[^】]*】|\[\s*[^\]]*\s*\])\s*/g, (m) => (/お知らせ|イベント|企画展|特別展|NEW|新着|開催/i.test(m) ? '' : m))
    .replace(/(?:の)?(?:お知らせ|ご案内|開催のお知らせ|開催のご案内)[！!]*$/g, '')
    .replace(/\s*[-|｜]\s*[^-|｜]+$/, '')
    .trim()
    .slice(0, 85);
}

function extractMainContentHtml(html) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch && mainMatch[1].length > 200) return mainMatch[1];
  const articleMatch = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  if (articleMatch && articleMatch[1].length > 200) return articleMatch[1];
  return String(html || '')
    .replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, ' ')
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, ' ');
}

const ENDED_PAGE_RE =
  /(?:本(?:イベント|シンポジウム|企画展|特別展|展示|講座|事業|見学会)|開催|展示|会期|イベント|シンポジウム)は終了(?:しました|いたしました)|終了しました[。！!]|終了いたしました[。！!]|閉幕しました/;

const HUB_PATH_RE = /\/(?:event|events|exhibition|exhibitions|tenji|kikaku|special|schedule|lecture|workshop|news|topics)(?:\/|$|\.)/i;
const HUB_TEXT_RE = /^(?:企画展|特別展|展覧会|展示案内|展示のご案内|イベント|イベント情報|イベント案内|催し物|講座|体験|お知らせ|新着情報)/;

/**
 * HTMLからイベント候補リンクと、下層のイベント/展示一覧ハブURLを抽出
 */
function extractLinksFromHtml(html, pageUrl, baseHost, isDedicated, seenHref) {
  const candidates = [];
  const hubUrls = [];
  const seenHub = new Set();
  const linkRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;

  while ((match = linkRe.exec(html)) !== null) {
    const absUrl = resolveUrl(pageUrl, decodeHtmlEntities(match[1]));
    if (!absUrl || /\.pdf($|\?)/i.test(absUrl)) continue;
    const rawText = stripTags(match[2]).replace(/\s+/g, ' ').trim();
    if (!rawText) continue;

    // 同一ドメインの下層「展示・イベント一覧」ページを最大2つ候補として拾う
    try {
      const u = new URL(absUrl);
      if (
        u.hostname === baseHost &&
        absUrl !== pageUrl &&
        !seenHub.has(absUrl) &&
        !/過去|アーカイブ|終了|休館|利用案内|アクセス/.test(rawText) &&
        (HUB_PATH_RE.test(u.pathname) || (rawText.length <= 24 && HUB_TEXT_RE.test(rawText)))
      ) {
        seenHub.add(absUrl);
        hubUrls.push(absUrl);
      }
    } catch {
      // ignore
    }

    if (seenHref.has(absUrl)) continue;
    if (rawText.length < 8 || rawText.length > 140) continue;
    if (!EVENT_KEYWORD_RE.test(rawText)) continue;
    if (EXCLUDE_TITLE_RE.test(rawText)) continue;

    // 非縄文専門施設（自治体ドメイン・総合博物館等）はタイトルに純粋な縄文・考古遺跡系ワードを要求
    const isStrongJomon = JOMON_TEXT_RE.test(rawText) || /考古学講座|遺跡/.test(rawText);
    if (!isDedicated && !isStrongJomon) continue;
    if (NON_JOMON_ERA_RE.test(rawText) && !JOMON_TEXT_RE.test(rawText)) continue;

    seenHref.add(absUrl);
    candidates.push({ title: cleanEventTitle(rawText), rawText, url: absUrl });
  }

  return { candidates, hubUrls };
}

/**
 * 1つの公式サイトURLからイベント候補を抽出（下層の展示・イベント一覧も最大2ページまで自動巡回）
 */
async function scrapeOfficialSource(source, todayStr) {
  const fetched = await fetchTextSmart(source.url);
  if (!fetched) return [];

  const { html, finalUrl } = fetched;
  const baseHost = new URL(finalUrl).hostname;
  const hostLower = baseHost.toLowerCase();
  const isNonDedicatedDomain =
    /\.(?:lg|pref|city|town|vill)\./i.test(hostLower) ||
    /(?:kanko|kankou|tabi|navi|tourism|travel|bunka\.go\.jp|nabunken\.go\.jp|go-nagano|iwaki-museum\.com|yokohama-history\.org)/i.test(hostLower);
  const isGeneralMuseumName = /(?:博物館|考古資料館|歴史資料館|郷土資料館|歴史民俗資料館|埋蔵文化財センター)/.test(source.name) && !/縄文|加曽利|尖石|井戸尻|是川|釈迦堂/.test(source.name);
  const isDedicated = (source.jomonDedicated ?? JOMON_DEDICATED_SITE_RE.test(source.name)) && !isNonDedicatedDomain && !isGeneralMuseumName;

  const seenHref = new Set();
  const firstPass = extractLinksFromHtml(html, finalUrl, baseHost, isDedicated, seenHref);
  const candidates = [...firstPass.candidates];

  // 候補が少ない場合（またはトップページのみの場合）、下層のイベント・展示一覧ページを最大2つ辿る
  if (candidates.length < 4 && firstPass.hubUrls.length > 0) {
    // 自治体汎用ドメインは広すぎるので、イベント/展示パスが明確なハブのみ最大1件に絞る
    const maxHubs = isNonDedicatedDomain ? 1 : 2;
    const targetHubs = firstPass.hubUrls
      .filter((u) => !isNonDedicatedDomain || /exhibition|event|tenji|kikaku/i.test(u))
      .slice(0, maxHubs);

    for (const hubUrl of targetHubs) {
      const hubFetched = await fetchTextSmart(hubUrl);
      if (!hubFetched) continue;
      const subPass = extractLinksFromHtml(hubFetched.html, hubFetched.finalUrl, baseHost, isDedicated, seenHref);
      candidates.push(...subPass.candidates);
    }
  }

  // 最大5件まで詳細ページを追って正確な開催期間・説明を取得
  const events = [];
  let detailFetches = 0;

  for (const cand of candidates) {
    if (events.length >= 5) break;
    if (EXCLUDE_TITLE_RE.test(cand.title) || EXCLUDE_TITLE_RE.test(cand.rawText) || cand.title.length < 6) continue;
    if (/\/list\d+[^/]*\.html?$/i.test(cand.url)) continue;
    if (BLOCKED_URL_RE.test(cand.url)) continue;
    // リンク先頭の「YYYY.MM.DD」や「YYYY年M月D日更新」は記事公開日のことが多いため、古い記事を弾きつつ基準日(refDate)として保持する
    const leadingPubMatch = cand.rawText.match(
      /^\s*(202\d)(?:\s*年\s*|[.\/\-])(\d{1,2})(?:\s*月\s*|[.\/\-])(\d{1,2})\s*日?(?:\s*(?:更新|公開|掲載))?\s*/
    );
    let pubRefDate = new Date();
    if (leadingPubMatch) {
      const py = Number(leadingPubMatch[1]);
      const pm = Number(leadingPubMatch[2]);
      const pd = Number(leadingPubMatch[3]);
      const pubDateObj = new Date(py, pm - 1, pd);
      const todayObj = new Date(todayStr);
      const ageDays = (todayObj.getTime() - pubDateObj.getTime()) / (1000 * 60 * 60 * 24);
      // 270日以上前に公開・更新された過去記事（前年の募集・開催報告など）はスキップ
      if (ageDays > 270) continue;
      pubRefDate = pubDateObj;
    }
    const textWithoutLeadingPubDate = leadingPubMatch
      ? cand.rawText.slice(leadingPubMatch[0].length)
      : cand.rawText;
    let dates = parseEventDates(textWithoutLeadingPubDate, pubRefDate);
    let description = cand.rawText;

    // リンク文字列に日付がない場合、同一ドメインの詳細ページを確認
    try {
      const candHost = new URL(cand.url).hostname;
      if (dates.length === 0 && candHost === baseHost && detailFetches < 5) {
        detailFetches++;
        const detail = await fetchTextSmart(cand.url);
        if (detail) {
          const mainHtml = extractMainContentHtml(detail.html);
          const bodyText = stripTags(mainHtml);
          if (ENDED_PAGE_RE.test(bodyText)) continue;
          if (!isDedicated && !JOMON_TEXT_RE.test(bodyText) && !ARCHAEOLOGY_CONTEXT_RE.test(cand.title)) continue;
          if (NON_JOMON_ERA_RE.test(cand.title) && !JOMON_TEXT_RE.test(cand.title)) continue;

          dates = parseEventDates(bodyText, pubRefDate);
          const lines = bodyText
            .split('\n')
            .map((l) => l.trim())
            .filter(
              (l) =>
                l.length >= 18 &&
                !EXCLUDE_TITLE_RE.test(l) &&
                !/^【終了】|ナビゲーション|学校見学について|撮影・収蔵資料/.test(l) &&
                (l.match(/企画展「|特別展「/g) || []).length <= 1
            );
          // タイトルのキーワード付近の行を優先し、別イベントの見出し混入を防ぐ
          const titleAnchor = cand.title.replace(/[「」『』【】（）()\s]/g, '').slice(0, 8);
          const anchorIdx = titleAnchor.length >= 4
            ? lines.findIndex((l) => l.replace(/[「」『』【】（）()\s]/g, '').includes(titleAnchor))
            : -1;
          const searchWindow = anchorIdx >= 0 ? lines.slice(anchorIdx, anchorIdx + 6) : lines.slice(0, 8);
          const candidateDesc =
            searchWindow.find((l) => l !== cand.title && /開催|会期|展示|体験|講座|見学|縄文|遺跡|土器|土偶/.test(l)) ||
            searchWindow[0] ||
            '';
          // 別企画の『...』や「...」が混入していて元タイトルと無関係なら安全に rawText を使う
          const hasUnrelatedQuote =
            anchorIdx < 0 &&
            /[『「][^』」]{4,}[』」]/.test(candidateDesc) &&
            titleAnchor.length >= 4 &&
            !candidateDesc.replace(/[「」『』【】（）()\s]/g, '').includes(titleAnchor.slice(0, 5));
          description = (!candidateDesc || hasUnrelatedQuote ? cand.rawText : candidateDesc).slice(0, 160);
        }
      }
    } catch {
      // ignore URL error
    }

    if (dates.length === 0) continue;
    const dateStart = dates[0];
    const dateEnd = dates[dates.length - 1];
    // 年末年始の休館日（12/30〜1/1等）を誤抽出したケースを除外
    if (dateEnd.endsWith('-01-01') && (dateStart.endsWith('-12-29') || dateStart.endsWith('-12-30') || dateStart.endsWith('-12-31'))) continue;
    if (dateEnd < todayStr) continue;
    // 異常に遠い未来（2年以上先）や10ヶ月超の常設・通年ページは除外
    const startMs = new Date(dateStart).getTime();
    const endMs = new Date(dateEnd).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;
    if ((endMs - startMs) / (1000 * 60 * 60 * 24) > 300) continue;
    if (Number(dateStart.slice(0, 4)) > new Date().getFullYear() + 2) continue;

    const urlHash = crypto.createHash('sha256').update(cand.url).digest('hex').slice(0, 12);
    events.push({
      id: `evt-web-${urlHash}`,
      title: cand.title,
      date_start: dateStart,
      date_end: dateEnd,
      ...(source.id ? { location_id: source.id } : {}),
      facility_name: source.name,
      prefecture: source.prefecture || detectPrefecture(`${source.name} ${description}`),
      region: source.region || PREF_TO_REGION[source.prefecture] || detectRegionFallback(`${source.name} ${description}`),
      url: cand.url,
      category: detectCategory(cand.title) !== 'イベント' ? detectCategory(cand.title) : detectCategory(`${cand.title} ${description}`),
      description: description.slice(0, 180),
      source: 'official',
    });
  }

  return events;
}

/**
 * Google News RSS から全国の縄文イベントニュースを収集（開催日が本文/タイトルにあるもののみ）
 */
async function collectFromGoogleNewsRss(facilities, todayStr) {
  const events = [];
  const seenTitles = new Set();

  for (const q of GOOGLE_NEWS_QUERIES) {
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=ja&gl=JP&ceid=JP:ja`;
    const fetched = await fetchTextSmart(rssUrl);
    if (!fetched) continue;

    const itemRe = /<item>([\s\S]*?)<\/item>/gi;
    let m;
    while ((m = itemRe.exec(fetched.html)) !== null) {
      const block = m[1];
      const titleMatch = block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const descMatch = block.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>|<description>([\s\S]*?)<\/description>/i);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);

      const rawTitle = decodeHtmlEntities((titleMatch?.[1] || titleMatch?.[2] || '').trim());
      const link = decodeHtmlEntities((linkMatch?.[1] || '').trim());
      const desc = stripTags(decodeHtmlEntities(descMatch?.[1] || descMatch?.[2] || '')).replace(/\s+/g, ' ').trim();
      const pubDateRaw = (pubDateMatch?.[1] || '').trim();
      if (!rawTitle || !link) continue;

      const cleanTitle = cleanEventTitle(rawTitle)
        .replace(/\s*[（(][^）)]*(?:新聞|テレビ|放送|通信|経済|ナビ|東京|情報)[^）)]*[）)]\s*$/g, '')
        .trim();
      const normTitleKey = cleanTitle.replace(/[\s「」『』【】・\-ー―／/()（）]/g, '').slice(0, 12);
      if (seenTitles.has(cleanTitle) || (normTitleKey.length >= 8 && seenTitles.has(normTitleKey))) continue;
      if (!JOMON_TEXT_RE.test(`${rawTitle} ${desc}`)) continue;
      if (!EVENT_KEYWORD_RE.test(`${rawTitle} ${desc}`)) continue;
      if (EXCLUDE_TITLE_RE.test(rawTitle)) continue;
      if (NON_JOMON_ERA_RE.test(rawTitle) && !JOMON_TEXT_RE.test(rawTitle)) continue;

      const dates = parseEventDates(`${rawTitle}\n${desc}`);
      let dateStart = '';
      let dateEnd = '';
      let isEstimatedDate = false;

      if (dates.length > 0) {
        dateStart = dates[0];
        dateEnd = dates[dates.length - 1];
        if (dateEnd < todayStr) continue;
      } else if (pubDateRaw) {
        // RSS見出しに日付がない場合でも、直近21日以内の明確な縄文企画展・開催告知ニュースなら公開日を基準に救済
        const pubMs = Date.parse(pubDateRaw);
        const nowMs = Date.now();
        const ageDays = Number.isNaN(pubMs) ? 999 : (nowMs - pubMs) / (1000 * 60 * 60 * 24);
        const isPastReport = /終了|閉幕|盛況|振り返|行われた|開催された|開かれた|幕を閉じ|展示風景|ユーザー投稿|POSTS【|行ってきた|訪問記|鑑賞記|に[0-9０-９一二三四五六七八九十百千万]+人|を体験$|挑戦/.test(rawTitle);
        const isStrongEventTitle =
          JOMON_TEXT_RE.test(rawTitle) &&
          /(?:企画展|特別展|展覧会|テーマ展|速報展|開催へ|開催決定|開幕|始まる|参加者募集|申込受付|スタンプラリー)/.test(rawTitle);
        if (ageDays < -1 || ageDays > 21 || isPastReport || !isStrongEventTitle) continue;

        const startD = new Date(pubMs);
        const isExhibition = /企画展|特別展|展覧会|テーマ展|速報展/.test(rawTitle);
        const endD = new Date(pubMs + (isExhibition ? 30 : 14) * 24 * 60 * 60 * 1000);
        dateStart = startD.toISOString().slice(0, 10);
        dateEnd = endD.toISOString().slice(0, 10);
        if (dateEnd < todayStr) continue;
        isEstimatedDate = true;
      } else {
        continue;
      }

      seenTitles.add(cleanTitle);
      if (normTitleKey.length >= 8) seenTitles.add(normTitleKey);

      const combined = `${cleanTitle} ${desc.replace(/レッツエンジョイ東京|毎日新聞|朝日新聞|読売新聞|産経新聞|日経|Yahoo!ニュース/g, '')}`;
      // イベント会場の誤紐づけを防ぐため、archive を除外し museum/both/maibun → park → marker の順で優先マッチ
      const RSS_TYPE_PRIORITY = { museum: 0, both: 1, maibun: 2, park: 3, marker: 4 };
      const matchCandidates = facilities
        .filter((f) => f.facilityType !== 'archive' && f.facilityType in RSS_TYPE_PRIORITY)
        .filter((f) => {
          const bare = f.name.replace(/^特別史跡[\s　]*|^国指定史跡[\s　]*|^国史跡[\s　]*|^史跡[\s　]*/, '');
          return combined.includes(f.name) || (bare.length >= 3 && combined.includes(bare));
        })
        .sort((a, b) => (RSS_TYPE_PRIORITY[a.facilityType] ?? 9) - (RSS_TYPE_PRIORITY[b.facilityType] ?? 9) || b.name.length - a.name.length);
      const matched = matchCandidates[0];
      const pref = matched?.prefecture || detectPrefecture(combined);

      const rssHash = crypto.createHash('sha256').update(cleanTitle).digest('hex').slice(0, 12);
      const rssEventId = `evt-rss-${rssHash}`;
      if (BLOCKED_EVENT_IDS.has(rssEventId) || BLOCKED_URL_RE.test(link)) continue;
      const finalDesc = isEstimatedDate
        ? `${cleanTitle}（※最新ニュースより収集。正確な開催日程はリンク先記事をご確認ください）`
        : (desc.slice(0, 180) || cleanTitle);
      events.push({
        id: rssEventId,
        title: cleanTitle,
        date_start: dateStart,
        date_end: dateEnd,
        ...(matched?.id ? { location_id: matched.id } : {}),
        facility_name: matched?.name || (pref ? `${pref}内 関連施設` : '縄文関連施設'),
        prefecture: pref,
        region: matched?.region || PREF_TO_REGION[pref] || detectRegionFallback(combined),
        url: link,
        category: detectCategory(combined),
        description: finalDesc,
        source: 'rss',
      });
    }
  }

  return events;
}

async function runPool(items, concurrency, worker) {
  const results = [];
  let idx = 0;
  async function next() {
    while (idx < items.length) {
      const i = idx++;
      const res = await worker(items[i], i);
      if (Array.isArray(res) && res.length > 0) results.push(...res);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()));
  return results;
}

function pruneExpiredEvents(events) {
  // 終了した企画展・イベントも1年間（365日）はアーカイブとして保持し、検索の受け皿にする
  const todayStr = new Date().toISOString().slice(0, 10);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 365);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const upcoming = [];
  const archived = [];

  for (const e of events) {
    const end = e.date_end || e.date_start;
    if (!end || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
      upcoming.push(e);
      continue;
    }
    if (end >= todayStr) {
      upcoming.push(e);
    } else if (end >= cutoffStr) {
      archived.push(e);
    }
  }

  // アーカイブは終了日の新しい順に最大200件まで保持
  archived.sort((a, b) => String(b.date_end || b.date_start).localeCompare(String(a.date_end || a.date_start)));
  return [...upcoming, ...archived.slice(0, 200)];
}

async function main() {
  const todayStr = new Date().toISOString().slice(0, 10);
  console.log(`[WEB-EVENTS] Start (dryRun=${IS_DRY_RUN}, today=${todayStr})`);

  const facilities = loadJsonSafe(FACILITIES_PATH, []);
  const existingEvents = loadJsonSafe(EVENTS_PATH, []);

  // 1. イベント開催主体になり得る施設（museum/both/maibun/park）の公式URL + 追加公式ソースを巡回
  //    archive / marker や文化財DB系ドメインを除外し、博物館側を park より先に巡回して誤紐づけを防止
  const CRAWL_TYPE_PRIORITY = { museum: 0, both: 1, maibun: 2, park: 3 };
  const NON_EVENT_DB_HOST_RE = /(?:^|\.)(?:sitereports\.nabunken\.go\.jp|heritagemap\.nabunken\.go\.jp|kunishitei\.bunka\.go\.jp|online\.bunka\.go\.jp|bunka\.nii\.ac\.jp|wikipedia\.org)$/i;
  const crawlableFacilities = facilities
    .filter((f) => {
      if (!(f.facilityType in CRAWL_TYPE_PRIORITY)) return false;
      if (!f.url || !/^https?:\/\//.test(f.url) || /\.pdf($|\?)/i.test(f.url)) return false;
      try {
        const host = new URL(f.url).hostname;
        if (NON_EVENT_DB_HOST_RE.test(host)) return false;
      } catch {
        return false;
      }
      return true;
    })
    .sort((a, b) => (CRAWL_TYPE_PRIORITY[a.facilityType] ?? 9) - (CRAWL_TYPE_PRIORITY[b.facilityType] ?? 9));

  const sources = [
    ...EXTRA_OFFICIAL_SOURCES,
    ...crawlableFacilities.map((f) => ({
      id: f.id,
      name: f.name,
      prefecture: f.prefecture,
      region: f.region,
      url: f.url,
    })),
  ];

  console.log(`[WEB-EVENTS] Scanning ${sources.length} official sites (concurrency=${CONCURRENCY})...`);
  const officialEvents = await runPool(sources, CONCURRENCY, (src) => scrapeOfficialSource(src, todayStr));
  console.log(`[WEB-EVENTS] Official sites found: ${officialEvents.length} event(s).`);

  // 2. Google News RSS を巡回
  console.log(`[WEB-EVENTS] Fetching Google News RSS (${GOOGLE_NEWS_QUERIES.length} queries)...`);
  const rssEvents = await collectFromGoogleNewsRss(facilities, todayStr);
  console.log(`[WEB-EVENTS] Google News RSS found: ${rssEvents.length} event(s).`);

  // 3. マージ＆重複排除（ID・URL・完全一致に加え、引用タイトル「...」・先頭12文字のファジー重複も排除）
  const normalizeForDedup = (str) =>
    String(str || '')
      .replace(/^\s*202\d(?:\s*年\s*|[.\/\-])\d{1,2}(?:\s*月\s*|[.\/\-])\d{1,2}\s*日?\s*/, '')
      .replace(/^(?:イベント|お知らせ|企画展|特別展|講演会|ニュース)\s*/, '')
      .replace(/[「」『』【】（）()・\-ー―～〜\s／/：:!！?？]/g, '')
      .toLowerCase();

  const extractQuotedTitleKey = (str) => {
    const m = String(str || '').match(/[「『]([^」』]{6,})[」』]/);
    return m ? normalizeForDedup(m[1]).slice(0, 14) : '';
  };

  const existingIds = new Set(existingEvents.map((e) => e.id));
  const existingUrls = new Set(existingEvents.map((e) => e.url).filter(Boolean));
  const existingKeys = new Set(existingEvents.map((e) => `${e.facility_name}|${e.date_start}|${e.title}`));
  const existingFuzzyKeys = new Set();
  for (const e of existingEvents) {
    const norm = normalizeForDedup(e.title).slice(0, 14);
    if (norm.length >= 8) existingFuzzyKeys.add(norm);
    const qk = extractQuotedTitleKey(e.title);
    if (qk.length >= 6) existingFuzzyKeys.add(`q:${qk}`);
  }

  const blocked = loadBlockedSet();
  const added = [];
  for (const ev of [...officialEvents, ...rssEvents]) {
    if (blocked.ids.has(ev.id) || (ev.url && (blocked.urls.has(ev.url) || BLOCKED_URL_RE.test(ev.url)))) continue;
    const key = `${ev.facility_name}|${ev.date_start}|${ev.title}`;
    const norm = normalizeForDedup(ev.title).slice(0, 14);
    const qk = extractQuotedTitleKey(ev.title);
    const isFuzzyDup =
      (norm.length >= 8 && existingFuzzyKeys.has(norm)) ||
      (qk.length >= 6 && existingFuzzyKeys.has(`q:${qk}`));
    if (existingIds.has(ev.id) || existingUrls.has(ev.url) || existingKeys.has(key) || isFuzzyDup) continue;
    existingIds.add(ev.id);
    existingUrls.add(ev.url);
    existingKeys.add(key);
    if (norm.length >= 8) existingFuzzyKeys.add(norm);
    if (qk.length >= 6) existingFuzzyKeys.add(`q:${qk}`);
    added.push(ev);
  }

  const merged = pruneExpiredEvents([...existingEvents, ...added]);
  merged.sort((a, b) => String(a.date_start).localeCompare(String(b.date_start)));

  console.log(`[WEB-EVENTS] Added: ${added.length}, Total after pruning: ${merged.length}`);
  if (added.length > 0) {
    console.log('[WEB-EVENTS] Newly added events:');
    console.log(JSON.stringify(added, null, 2));
  }

  if (IS_DRY_RUN) {
    console.log('[WEB-EVENTS] Dry run complete (no files written).');
    return;
  }

  fs.writeFileSync(EVENTS_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf-8');
  console.log('[WEB-EVENTS] Updated app/data/events.json successfully.');

  // 4. GEMINI_API_KEY が設定されている場合は、新規未検証イベントを AI 最終審査にかける
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY20261336 || process.env.GEMINI_API_KEY);
  if (hasGeminiKey && !process.argv.includes('--skip-ai')) {
    const { spawnSync } = require('child_process');
    const aiScript = path.join(__dirname, 'verify-events-with-ai.mjs');
    if (fs.existsSync(aiScript)) {
      console.log('[WEB-EVENTS] Running Gemini AI event verifier...');
      spawnSync(process.execPath, [aiScript], { stdio: 'inherit', env: process.env });
    }
  }
}

main().catch((err) => {
  console.error('[WEB-EVENTS] Fatal error:', err);
  process.exit(1);
});
