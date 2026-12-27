#!/usr/bin/env node
/**
 * collect-jomon-news.js
 * Google News RSS から全国の縄文時代関連ニュース（発掘・新発見・研究・文化財指定等）を収集し、
 * app/data/news.json を自動更新するスクリプト。
 *
 * 使い方:
 *   node scripts/collect-jomon-news.js            # 通常実行（app/data/news.json を更新）
 *   node scripts/collect-jomon-news.js --dry-run  # 書き込まずに標準出力で確認
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DRY_RUN = process.argv.includes('--dry-run');
const ROOT_DIR = path.resolve(__dirname, '..');
const FACILITIES_PATH = path.join(ROOT_DIR, 'app', 'data', 'facilities.json');
const NEWS_PATH = path.join(ROOT_DIR, 'app', 'data', 'jomon-news.json');

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';
const FETCH_TIMEOUT_MS = 12000;
const RETENTION_DAYS = 180;
const MAX_NEWS_ITEMS = 150;

const NEWS_QUERIES = [
  '縄文 (発掘 OR 出土 OR 発見 OR 遺跡)',
  '(土偶 OR 縄文土器 OR 貝塚 OR 環状列石 OR 黒曜石) (発見 OR 出土 OR 調査)',
  '縄文時代 (研究 OR DNA OR 分析 OR 論文 OR 新発見)',
  '(国宝 OR 重要文化財 OR 史跡 OR 世界遺産) 縄文',
  '縄文 (博物館 OR 埋蔵文化財センター) (公開 OR 展示 OR 発表)',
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

const JOMON_CORE_RE =
  /縄文|土偶|遮光器|火焔型|火焔土器|貝塚|環状列石|ストーンサークル|周堤墓|環状木柱列|黒曜石|押型文|曽畑式|竪穴住居|竪穴建物|亀ヶ岡|三内丸山|加曽利|尖石|井戸尻|是川|大湯|御所野|小牧野|伊勢堂岱|北黄金|垣ノ島|大船遺跡|キウス|真脇|鳥浜|福井洞窟|上野原|なじょもん|じょーもぴあ/;

const NOISE_RE =
  /株価|決算|求人|採用|ふるさと納税|楽天|Amazon|メルカリ|ガチャ|カプセルトイ|福袋|ホテル予約|不動産|マンション|選挙|議会|交通事故|逮捕|容疑|火災|地震速報|天気予報|占い|競馬|ウマニティ|出馬表|パチンコ|パチスロ|不正生コン|生コンクリート|偽装|リコール|詐欺|強盗|殺人|暴行|不祥事|貝塚駅|撮影）$/;

const MODERN_KAIZUKA_PLACE_RE =
  /(?:JR|西鉄|南海)?貝塚駅|貝塚市|貝塚線|貝塚IC|貝塚インター|貝塚警察署|貝塚病院/g;

const NON_JOMON_ONLY_RE =
  /古墳|埴輪|はにわ|弥生|飛鳥時代|奈良時代|平安時代|鎌倉時代|室町時代|戦国|織田信長|豊臣秀吉|徳川家康|江戸時代|幕末|恐竜|化石|アンモナイト|マンモス/;

function loadJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function decodeHtmlEntities(str) {
  let out = String(str || '');
  for (let i = 0; i < 2; i++) {
    out = out
      .replace(/&amp;/gi, '&')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
  }
  return out;
}

function stripTags(html) {
  return decodeHtmlEntities(String(html || ''))
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toJstDateStr(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const jst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

function detectCategory(text) {
  if (/発掘|出土|発見|見つかる|確認|現地説明会|掘削|遺構|住居跡|貝層|丸木舟|黒曜石製/.test(text)) {
    return '発掘・新発見';
  }
  if (/DNA|ゲノム|解析|分析|年代測定|論文|研究|復元|科学|起源|ルーツ|解明|産地/.test(text)) {
    return '研究・分析';
  }
  if (/国宝|重要文化財|重文|史跡|世界遺産|登録|指定|答申|リニューアル|開館|オープン|博物館|埋蔵文化財センター/.test(text)) {
    return '文化財・指定';
  }
  return 'トピック';
}

function detectPrefecture(text) {
  for (const pref of Object.keys(PREF_TO_REGION)) {
    if (text.includes(pref)) return pref;
    const short = pref.replace(/[都府県]$/, '');
    if (short.length >= 2 && text.includes(short)) return pref;
  }
  return '';
}

function buildFacilityMatcher(facilities) {
  const entries = [];
  for (const f of facilities) {
    const rawName = String(f.name || '');
    // 括弧内外から固有キーワードを抽出（汎用すぎる名前は除外）
    const cleaned = rawName
      .replace(/^(?:特別史跡|国指定史跡|国史跡|史跡|県指定史跡|市指定史跡|東京都指定史跡|北海道指定史跡|沖縄県指定史跡|長崎県指定史跡|愛知県指定史跡|神戸市指定史跡|沖縄市指定史跡)\s*/, '')
      .trim();
    const parts = cleaned
      .split(/[（(）)・／/]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3 && !/^(?:博物館|資料館|歴史館|考古館|遺跡公園|縄文公園|埋蔵文化財センター|本館|分館|体験学習館)$/.test(s));

    const keywords = new Set([cleaned, ...parts]);
    for (const kw of keywords) {
      if (kw.length >= 3) {
        entries.push({ kw, id: f.id, name: f.name, prefecture: f.prefecture, region: f.region });
      }
    }
  }
  // 長い固有名詞から優先マッチ
  entries.sort((a, b) => b.kw.length - a.kw.length);
  return entries;
}

function matchFacility(text, matcher) {
  for (const m of matcher) {
    if (text.includes(m.kw)) {
      return { facility_id: m.id, facility_name: m.name, prefecture: m.prefecture, region: m.region };
    }
  }
  return null;
}

function normalizeTitleKey(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[【】「」『』（）()［］\[\]・、。，．,\.!！?？:：;；\-ー―〜～\s]/g, '');
}

function extractBigramSet(str) {
  const s = normalizeTitleKey(str);
  const set = new Set();
  for (let i = 0; i < s.length - 1; i++) {
    set.add(s.slice(i, i + 2));
  }
  return set;
}

function isSimilarTitle(a, b) {
  const na = normalizeTitleKey(a);
  const nb = normalizeTitleKey(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.length >= 12 && nb.length >= 12 && (na.includes(nb.slice(0, 12)) || nb.includes(na.slice(0, 12)))) {
    return true;
  }
  const sa = extractBigramSet(na);
  const sb = extractBigramSet(nb);
  if (sa.size < 4 || sb.size < 4) return false;
  let inter = 0;
  for (const bg of sa) {
    if (sb.has(bg)) inter++;
  }
  const jaccard = inter / (sa.size + sb.size - inter);
  return jaccard >= 0.45;
}

async function fetchRss(query) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=ja&gl=JP&ceid=JP:ja`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/xml,text/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ja,en;q=0.8',
      },
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!res.ok) return '';
    return await res.text();
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const todayStr = toJstDateStr(new Date());
  const cutoffMs = new Date(todayStr).getTime() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const cutoffStr = new Date(cutoffMs).toISOString().slice(0, 10);

  const facilities = loadJsonSafe(FACILITIES_PATH, []);
  const facilityMatcher = buildFacilityMatcher(facilities);
  const existingNews = loadJsonSafe(NEWS_PATH, []);

  console.log(`📰 [collect-jomon-news] 開始 (基準日: ${todayStr}, 保持下限: ${cutoffStr}, 既存: ${existingNews.length}件)`);

  const collected = [];

  for (const q of NEWS_QUERIES) {
    const xml = await fetchRss(q);
    if (!xml) {
      console.log(`  ⚠️ RSS取得失敗: ${q}`);
      continue;
    }

    const itemRe = /<item>([\s\S]*?)<\/item>/gi;
    let m;
    let queryHits = 0;

    while ((m = itemRe.exec(xml)) !== null) {
      const block = m[1];
      const titleMatch = block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const descMatch = block.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>|<description>([\s\S]*?)<\/description>/i);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
      const sourceMatch = block.match(/<source\b[^>]*>([\s\S]*?)<\/source>/i);

      const rawTitle = decodeHtmlEntities((titleMatch?.[1] || titleMatch?.[2] || '').trim());
      const link = decodeHtmlEntities((linkMatch?.[1] || '').trim());
      const descRaw = stripTags(descMatch?.[1] || descMatch?.[2] || '');
      const pubDateStr = toJstDateStr((pubDateMatch?.[1] || '').trim());
      let sourceName = decodeHtmlEntities((sourceMatch?.[1] || '').trim());

      if (!rawTitle || !link || !pubDateStr) continue;
      if (pubDateStr < cutoffStr) continue;

      // 末尾の「 - 媒体名」を分離
      let cleanTitle = rawTitle;
      const tailMatch = rawTitle.match(/\s[-－—–]\s([^-\s][^|｜]{1,30})$/);
      if (tailMatch) {
        if (!sourceName) sourceName = tailMatch[1].trim();
        cleanTitle = rawTitle.slice(0, tailMatch.index).trim();
      }
      if (!sourceName) sourceName = 'ニュース';

      const combined = `${cleanTitle} ${descRaw}`;
      const combinedForCore = combined.replace(MODERN_KAIZUKA_PLACE_RE, '');
      const titleForCore = cleanTitle.replace(MODERN_KAIZUKA_PLACE_RE, '');
      if (!JOMON_CORE_RE.test(combinedForCore)) continue;
      if (NOISE_RE.test(cleanTitle) || NOISE_RE.test(sourceName)) continue;
      // タイトルが非縄文時代のみで「縄文」関連語がタイトルにないものは除外
      if (NON_JOMON_ONLY_RE.test(cleanTitle) && !JOMON_CORE_RE.test(titleForCore)) continue;
      // 海外の貝塚・石器ニュース（縄文の言及がないもの）を除外
      if (/(?:中国|韓国|エジプト|ローマ|欧州|ヨーロッパ|アメリカ|メキシコ|ペルー|イスラエル|トルコ)/.test(cleanTitle) && !/縄文|日本/.test(cleanTitle)) continue;

      // summary からタイトルの単純反復や媒体名を整理
      let summary = descRaw;
      const escapedSrc = sourceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (summary.startsWith(cleanTitle)) {
        summary = summary.slice(cleanTitle.length).trim();
      }
      summary = summary
        .replace(new RegExp(`[-－—–\\s]*${escapedSrc}[\\s　]*$`), '')
        .replace(new RegExp(`^[-－—–\\s]*${escapedSrc}[\\s　]*`), '')
        .trim();
      if (summary.length < 15 || isSimilarTitle(summary, cleanTitle)) {
        summary = '';
      } else {
        summary = summary.slice(0, 150);
      }

      const fac = matchFacility(combined, facilityMatcher);
      const prefecture = fac?.prefecture || detectPrefecture(combined);
      const region = fac?.region || (prefecture ? PREF_TO_REGION[prefecture] : '');

      const idHash = crypto.createHash('sha256').update(link).digest('hex').slice(0, 12);
      collected.push({
        id: `news-${idHash}`,
        title: cleanTitle.slice(0, 110),
        summary,
        url: link,
        source_name: sourceName.slice(0, 32),
        published_at: pubDateStr,
        category: detectCategory(combined),
        ...(prefecture ? { prefecture } : {}),
        ...(region ? { region } : {}),
        ...(fac ? { facility_id: fac.facility_id, facility_name: fac.facility_name } : {}),
      });
      queryHits++;
    }
    console.log(`  ✓ クエリ「${q}」: ${queryHits}件ヒット`);
  }

  // 既存 + 新規を統合し、新しい順で重複排除
  const all = [...collected, ...existingNews].filter((item) => item && item.published_at >= cutoffStr);
  all.sort((a, b) => {
    if (b.published_at !== a.published_at) return b.published_at.localeCompare(a.published_at);
    return a.id.localeCompare(b.id);
  });

  const deduped = [];
  const seenUrls = new Set();
  for (const item of all) {
    if (seenUrls.has(item.url)) continue;
    const isDup = deduped.some((kept) => {
      // 近い日付（±10日以内）で類似タイトルなら同一ニュースとみなす
      const diffDays = Math.abs(
        (new Date(kept.published_at).getTime() - new Date(item.published_at).getTime()) / (1000 * 60 * 60 * 24)
      );
      return diffDays <= 10 && isSimilarTitle(kept.title, item.title);
    });
    if (isDup) continue;
    seenUrls.add(item.url);
    deduped.push(item);
    if (deduped.length >= MAX_NEWS_ITEMS) break;
  }

  console.log(`✅ 収集完了: 統合後 ${deduped.length} 件`);
  if (DRY_RUN) {
    console.log('--- DRY RUN PREVIEW (top 15) ---');
    deduped.slice(0, 15).forEach((n, i) => {
      console.log(
        `${i + 1}. [${n.published_at}] [${n.category}] (${n.source_name}) ${n.title}${n.facility_name ? ' -> ' + n.facility_name : ''}`
      );
    });
    return;
  }

  if (collected.length === 0 && existingNews.length > 0) {
    console.log('⚠️ 新規取得0件（ネットワークエラー等）のため既存ファイルを保持します');
    return;
  }
  fs.writeFileSync(NEWS_PATH, JSON.stringify(deduped, null, 2) + '\n', 'utf-8');
  console.log(`💾 ${NEWS_PATH} を更新しました (${deduped.length} 件)`);
}

main().catch((err) => {
  console.error('❌ collect-jomon-news エラー:', err);
  process.exit(1);
});
