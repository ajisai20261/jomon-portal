/**
 * Jomon Portal - Facility Data Quality Gate Validator
 *
 * DATA_QUALITY_RULES.md に基づき app/data/facilities.json の全件を機械検証します。
 * 使い方:
 *   node scripts/validate-facilities-quality.mjs
 *   node scripts/validate-facilities-quality.mjs --strict  # 警告も終了コード1にする
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FAC_PATH = path.join(__dirname, '..', 'app', 'data', 'facilities.json');
const IS_STRICT = process.argv.includes('--strict');

const VALID_TYPES = new Set(['both', 'museum', 'maibun', 'park', 'marker', 'archive']);
const VALID_ACCESS_RANKS = new Set(['S', 'A', 'B', 'C']);
const VALID_REGIONS = new Set(['Hokkaido', 'Tohoku', 'Kanto', 'Chubu', 'Kinki', 'ChugokuShikoku', 'KyushuOkinawa']);

const OFFICIAL_TAGS = new Set([
  '土器', '入館無料', '石器', '貝塚', '土偶', '駅チカ', '体験可', '重要文化財',
  '旧石器', '竪穴住居', '平日のみ', '休館中', '装身具', '黒曜石', '要予約',
  'ジオラマ', '世界遺産', '石棒', '骨角器', '閉館', '環状列石', '火焔型土器',
  '漆器', '木製品', '国宝', '土製品', '丸木舟', '指定文化財',
]);

const FORBIDDEN_TEXT_RE =
  /踏査報告によれば|旅行サイト情報によれば|口コミによれば|地域ブログ記録によれば|既存登録済|未登録展示施設|一次資料未確認|公式徒歩分数未記載|データ編集上の|要再確認|要最終確認|調査中/;

const facs = JSON.parse(fs.readFileSync(FAC_PATH, 'utf8'));
const idSet = new Set(facs.map((f) => f.id));

const errors = [];
const warnings = [];
const coordMap = new Map();
const copyMap = new Map();

for (const f of facs) {
  const tag = `[${f.id} ${f.name}]`;

  // 1. facilityType & region
  if (!VALID_TYPES.has(f.facilityType)) {
    errors.push(`${tag} 無効な facilityType: ${f.facilityType}`);
  }
  if (!VALID_REGIONS.has(f.region)) {
    errors.push(`${tag} 無効な region: "${f.region}" (Hokkaido/Tohoku/Kanto/Chubu/Kinki/ChugokuShikoku/KyushuOkinawa のみ)`);
  }

  // 2. copy length <= 21 & uniqueness tracking
  const copyLen = (f.copy || '').length;
  if (copyLen === 0) {
    errors.push(`${tag} copy が空です`);
  } else if (copyLen > 21) {
    errors.push(`${tag} copy が21文字超過 (${copyLen}字): ${f.copy}`);
  } else {
    if (!copyMap.has(f.copy)) copyMap.set(f.copy, []);
    copyMap.get(f.copy).push(`${f.id}:${f.name}`);
  }

  // 3. official 28 tags only & strictly <= 3 tags across ALL facilities
  if (!Array.isArray(f.tags) || f.tags.length === 0) {
    errors.push(`${tag} tags が空です`);
  } else {
    if (f.tags.length > 3) {
      errors.push(`${tag} tags が3個超過 (${f.tags.length}個): ${f.tags.join(', ')}`);
    }
    for (const t of f.tags) {
      if (!OFFICIAL_TAGS.has(t)) {
        errors.push(`${tag} 公式28タグ外のタグが混入: "${t}"`);
      }
    }
  }

  // 4. forbidden meta text & unmatched parens
  const fieldsToCheck = [
    ['address', f.address || ''],
    ['copy', f.copy || ''],
    ['description', f.description || ''],
    ['access.train', f.access?.train || ''],
    ['access.bus', f.access?.bus || ''],
    ['access.car', f.access?.car || ''],
    ['access.info', f.access?.info || ''],
  ];
  for (const [fname, val] of fieldsToCheck) {
    const fm = val.match(FORBIDDEN_TEXT_RE);
    if (fm) {
      errors.push(`${tag} ${fname} に禁則表現 "${fm[0]}" が混入`);
    }
    const openP = (val.match(/（/g) || []).length;
    const closeP = (val.match(/）/g) || []).length;
    if (openP !== closeP) {
      errors.push(`${tag} ${fname} の全角括弧が不整合 (開:${openP} / 閉:${closeP})`);
    }
  }

  // 5. URL check
  if (!f.url || !/^https?:\/\//.test(f.url)) {
    errors.push(`${tag} URL が未設定または不正: ${f.url}`);
  } else if (f.url.includes('sitereports.nabunken.go.jp/en/')) {
    errors.push(`${tag} 全国文化財総覧が英語版(/en/)です: ${f.url}`);
  }

  // 6. access & access.rank (S/A/B/C required for all visitable facilities)
  const hasAccessText = Boolean(f.access?.train || f.access?.bus || f.access?.car || f.access?.info);
  if (!hasAccessText) {
    warnings.push(`${tag} access 情報が空です`);
  }
  if (f.facilityType !== 'archive') {
    if (!f.access?.rank || !VALID_ACCESS_RANKS.has(f.access.rank)) {
      errors.push(`${tag} access.rank (S/A/B/C) が未設定または不正: ${f.access?.rank ?? 'undefined'}`);
    }
  }

  // 7. coordinates & duplicate coordinate detection
  if (typeof f.lat !== 'number' || typeof f.lng !== 'number') {
    errors.push(`${tag} 座標(lat/lng)が未設定`);
  } else if (f.lat < 20 || f.lat > 46 || f.lng < 122 || f.lng > 154) {
    errors.push(`${tag} 座標が日本国外: ${f.lat}, ${f.lng}`);
  } else {
    const ck = `${f.lat.toFixed(5)},${f.lng.toFixed(5)}`;
    if (!coordMap.has(ck)) coordMap.set(ck, []);
    coordMap.get(ck).push(f);
  }

  // 8. exhibitFacilities referential integrity (+ guard against legacy exhibitFacilityIds)
  if ('exhibitFacilityIds' in f) {
    errors.push(`${tag} 非推奨キー exhibitFacilityIds が残っています（exhibitFacilities 配列オブジェクト形式に統一してください）`);
  }
  if (Array.isArray(f.exhibitFacilities)) {
    for (const ex of f.exhibitFacilities) {
      if (ex.id && !idSet.has(ex.id)) {
        errors.push(`${tag} exhibitFacilities に存在しないID参照: ${ex.id}`);
      }
    }
  }

  // 9. thumbnail file existence check
  if (!f.thumbnail) {
    errors.push(`${tag} thumbnail が未設定です`);
  } else {
    const thumbFull = path.join(__dirname, '..', 'public', f.thumbnail.replace(/^\//, ''));
    if (!fs.existsSync(thumbFull)) {
      errors.push(`${tag} thumbnail ファイルが存在しません: ${f.thumbnail}`);
    }
  }
}

// Check exact duplicate copies
for (const [cp, list] of copyMap.entries()) {
  if (list.length >= 2) {
    errors.push(`同一キャッチコピー重複 (${list.length}件) "${cp}": ${list.join(' / ')}`);
  }
}

// Check exact duplicate coordinates among marker/park/archive
for (const [ck, list] of coordMap.entries()) {
  if (list.length >= 2) {
    const names = list.map((x) => `${x.id}:${x.name}`).join(' / ');
    warnings.push(`同一座標 (${ck}) が ${list.length} 件重複: ${names}`);
  }
}

console.log(`[QUALITY-GATE] Checked ${facs.length} facilities | Errors: ${errors.length} | Warnings: ${warnings.length}`);
if (errors.length > 0) {
  console.log('\n❌ ERRORS:');
  errors.slice(0, 40).forEach((e) => console.log('  ' + e));
  if (errors.length > 40) console.log(`  ... and ${errors.length - 40} more`);
}
if (warnings.length > 0) {
  console.log('\n⚠️ WARNINGS (first 15):');
  warnings.slice(0, 15).forEach((w) => console.log('  ' + w));
  if (warnings.length > 15) console.log(`  ... and ${warnings.length - 15} more`);
}

if (errors.length > 0 || (IS_STRICT && warnings.length > 0)) {
  process.exit(1);
}
console.log('✅ All strict quality rules PASSED!');
