/**
 * Jomon Portal - Daily X (Twitter) Auto Poster (X API v2 + OAuth 1.0a)
 *
 * 1日1回、開催中・直近の未投稿縄文イベントを @Jomon_Portal へ自動投稿します。
 * 未投稿イベントがない日は、全国106カ所の縄文遺跡からピックアップ紹介を投稿します。
 *
 * 必要な環境変数（GitHub Secrets に登録）:
 *   X_API_KEY               (Consumer Key / API Key)
 *   X_API_SECRET            (Consumer Secret / API Key Secret)
 *   X_ACCESS_TOKEN          (Access Token - Read and Write 権限)
 *   X_ACCESS_TOKEN_SECRET   (Access Token Secret)
 *
 * 使い方:
 *   node scripts/post-daily-event-to-x.js --dry-run   # 投稿せずに文面だけ確認
 *   node scripts/post-daily-event-to-x.js             # Xへ実際に投稿して履歴を更新
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'app', 'data');
const EVENTS_PATH = path.join(DATA_DIR, 'events.json');
const FACILITIES_PATH = path.join(DATA_DIR, 'facilities.json');
const POSTED_LOG_PATH = path.join(DATA_DIR, 'posted-x-events.json');

const IS_DRY_RUN = process.argv.includes('--dry-run');

const X_API_KEY = process.env.X_API_KEY || '';
const X_API_SECRET = process.env.X_API_SECRET || '';
const X_ACCESS_TOKEN = process.env.X_ACCESS_TOKEN || '';
const X_ACCESS_TOKEN_SECRET = process.env.X_ACCESS_TOKEN_SECRET || '';

function loadJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function getJstTodayStr() {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

function formatDateShort(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso || '';
  return `${Number(m[2])}/${Number(m[3])}`;
}

function percentEncode(str) {
  return encodeURIComponent(String(str)).replace(/[!'()*]/g, (c) =>
    '%' + c.charCodeAt(0).toString(16).toUpperCase()
  );
}

function buildOAuth1Header(method, url) {
  const oauthParams = {
    oauth_consumer_key: X_API_KEY,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: X_ACCESS_TOKEN,
    oauth_version: '1.0',
  };

  const paramString = Object.keys(oauthParams)
    .sort()
    .map((k) => `${percentEncode(k)}=${percentEncode(oauthParams[k])}`)
    .join('&');

  const signatureBase = [
    method.toUpperCase(),
    percentEncode(url),
    percentEncode(paramString),
  ].join('&');

  const signingKey = `${percentEncode(X_API_SECRET)}&${percentEncode(X_ACCESS_TOKEN_SECRET)}`;
  const signature = crypto
    .createHmac('sha1', signingKey)
    .update(signatureBase)
    .digest('base64');

  const headerParams = { ...oauthParams, oauth_signature: signature };
  const headerStr = Object.keys(headerParams)
    .sort()
    .map((k) => `${percentEncode(k)}="${percentEncode(headerParams[k])}"`)
    .join(', ');

  return `OAuth ${headerStr}`;
}

async function postTweet(text) {
  const url = 'https://api.x.com/2/tweets';
  const authHeader = buildOAuth1Header('POST', url);

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });

  const bodyText = await res.text();
  if (!res.ok) {
    throw new Error(`X API error (${res.status}): ${bodyText.slice(0, 400)}`);
  }

  return JSON.parse(bodyText);
}

function buildEventTweet(ev) {
  const prefTag = ev.prefecture ? ` #${ev.prefecture.replace(/[都府県]$/, '')}` : '';
  const prefBadge = ev.prefecture ? `【${ev.prefecture}】` : '';
  const dateRange =
    ev.date_end && ev.date_end !== ev.date_start
      ? `${formatDateShort(ev.date_start)}〜${formatDateShort(ev.date_end)}`
      : formatDateShort(ev.date_start);

  const title = String(ev.title || '').trim().slice(0, 48);
  const facility = String(ev.facility_name || '').trim().slice(0, 32);
  const facilityTag = (() => {
    const base = String(ev.facility_name || '').replace(/[（(][^）)]*[）)]/g, '').trim() || String(ev.facility_name || '').trim();
    const cleaned = base.replace(/[\s　・／/&＆〜～\-－―「」『』【】（）()!！?？、。,.：:｜|]/g, '');
    return cleaned && cleaned !== '縄文' ? ` #${cleaned}` : '';
  })();
  const link = ev.location_id
    ? `https://www.jomon-portal.jp/events`
    : 'https://www.jomon-portal.jp/events';

  return [
    `🏺 縄文イベント情報${prefBadge}`,
    '',
    title,
    `📅 ${dateRange}`,
    facility ? `🏛 ${facility}` : '',
    '',
    `全国の縄文イベント一覧👇`,
    link,
    `#縄文${facilityTag}`,
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n')
    .trim();
}

function buildFacilityPickupTweet(f) {
  const nameTag = (() => {
    const base = String(f.name || '').replace(/[（(][^）)]*[）)]/g, '').trim() || String(f.name || '').trim();
    const cleaned = base.replace(/[\s　・／/&＆〜～\-－―「」『』【】（）()!！?？、。,.：:｜|]/g, '');
    return cleaned && cleaned !== '縄文' ? ` #${cleaned}` : '';
  })();
  const copy = String(f.copy || '').trim();
  const link = `https://www.jomon-portal.jp/facility/${f.id}`;

  return [
    `🏺 今日の縄文ピックアップ【${f.prefecture}】`,
    '',
    `${f.name}`,
    copy ? `✨ ${copy}` : '',
    '',
    `見どころ・アクセスはこちら👇`,
    link,
    `#縄文${nameTag}`,
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n')
    .trim();
}

async function main() {
  const todayStr = getJstTodayStr();
  console.log(`[X-POST] Start (dryRun=${IS_DRY_RUN}, today=${todayStr})`);

  const events = loadJsonSafe(EVENTS_PATH, []);
  const facilities = loadJsonSafe(FACILITIES_PATH, []);
  const postedLog = loadJsonSafe(POSTED_LOG_PATH, { eventIds: [], facilityIds: [] });
  const postedEventIds = new Set(Array.isArray(postedLog.eventIds) ? postedLog.eventIds : []);
  const postedFacilityIds = new Set(Array.isArray(postedLog.facilityIds) ? postedLog.facilityIds : []);

  // 1. 開催中・今後の未投稿イベントを優先選出（開始日が近い順）
  const activeEvents = events
    .filter((e) => (e.date_end || e.date_start || '') >= todayStr)
    .sort((a, b) => String(a.date_start).localeCompare(String(b.date_start)));

  const nextEvent = activeEvents.find((e) => !postedEventIds.has(e.id));

  let tweetText = '';
  let pickedType = '';
  let pickedId = '';

  if (nextEvent) {
    pickedType = 'event';
    pickedId = nextEvent.id;
    tweetText = buildEventTweet(nextEvent);
  } else if (facilities.length > 0) {
    // 未投稿イベントがなければ見学可能な主要施設から未投稿の遺跡をピックアップ（archive / marker / 閉館・休館中は除外）
    const pickupPool = facilities.filter(
      (f) =>
        f.facilityType !== 'archive' &&
        f.facilityType !== 'marker' &&
        !(Array.isArray(f.tags) && (f.tags.includes('閉館') || f.tags.includes('休館中')))
    );
    const basePool = pickupPool.length > 0 ? pickupPool : facilities;
    let unpostedFacilities = basePool.filter((f) => !postedFacilityIds.has(f.id));
    if (unpostedFacilities.length === 0) {
      postedFacilityIds.clear();
      unpostedFacilities = basePool;
    }
    const picked = unpostedFacilities[Math.floor(Math.random() * unpostedFacilities.length)];
    pickedType = 'facility';
    pickedId = picked.id;
    tweetText = buildFacilityPickupTweet(picked);
  } else {
    console.log('[X-POST] No events or facilities available.');
    return;
  }

  console.log(`[X-POST] Selected (${pickedType}: ${pickedId}):`);
  console.log('----------------------------------------');
  console.log(tweetText);
  console.log('----------------------------------------');

  if (IS_DRY_RUN) {
    console.log('[X-POST] Dry run complete (not posted).');
    return;
  }

  if (!X_API_KEY || !X_API_SECRET || !X_ACCESS_TOKEN || !X_ACCESS_TOKEN_SECRET) {
    console.warn(
      '[X-POST] X API credentials (X_API_KEY / X_API_SECRET / X_ACCESS_TOKEN / X_ACCESS_TOKEN_SECRET) are not configured yet. Skipping actual post.'
    );
    return;
  }

  const result = await postTweet(tweetText);
  console.log('[X-POST] Posted successfully! Tweet ID:', result?.data?.id || 'unknown');

  if (pickedType === 'event') {
    postedEventIds.add(pickedId);
  } else if (pickedType === 'facility') {
    postedFacilityIds.add(pickedId);
  }

  const updatedLog = {
    lastPostedAt: new Date().toISOString(),
    eventIds: Array.from(postedEventIds).slice(-200),
    facilityIds: Array.from(postedFacilityIds).slice(-200),
  };
  fs.writeFileSync(POSTED_LOG_PATH, JSON.stringify(updatedLog, null, 2) + '\n', 'utf-8');
  console.log('[X-POST] Updated posted-x-events.json.');
}

main().catch((err) => {
  console.error('[X-POST] Fatal error:', err);
  process.exit(1);
});
