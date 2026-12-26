import type { Metadata } from 'next';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import { PREFECTURES, REGION_GROUPS } from '@/app/data/prefectures';
import { getFacilityTypeMeta } from '@/app/data/facilityTypes';
import styles from './page.module.css';

interface FacilityBrief {
  id: string;
  name: string;
  prefecture: string;
  address?: string;
  facilityType?: string;
  tags?: string[];
}

const facilities = facilitiesRaw as FacilityBrief[];
const TOTAL_COUNT = facilities.length;
const PAGE_URL = 'https://www.jomon-portal.jp/list';
const PAGE_TITLE = `【全国${TOTAL_COUNT}カ所】日本の縄文遺跡・博物館一覧（都道府県別）｜JOMON PORTAL`;
const PAGE_DESCRIPTION = `北海道から沖縄まで全国47都道府県・全${TOTAL_COUNT}カ所の縄文遺跡・考古博物館・埋蔵文化財センターを1ページにまとめた都道府県別の全件一覧ページ。施設名・市町村・種別から目的の縄文スポットへすぐアクセスできます。`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: '/list',
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    type: 'website',
    siteName: 'JOMON PORTAL（縄文ポータル）',
    locale: 'ja_JP',
    images: [
      {
        url: `/images/ogp_jomon_portal.jpg?v=${TOTAL_COUNT}`,
        width: 1200,
        height: 630,
        alt: PAGE_TITLE,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Jomon_Portal',
    creator: '@Jomon_Portal',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [`/images/ogp_jomon_portal.jpg?v=${TOTAL_COUNT}`],
  },
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${PAGE_URL}#collection`,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
      inLanguage: 'ja',
      numberOfItems: TOTAL_COUNT,
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: 'https://www.jomon-portal.jp/' },
        { '@type': 'ListItem', position: 2, name: '全国 縄文遺跡・博物館一覧', item: PAGE_URL },
      ],
    },
  ],
};

function extractMunicipality(address?: string, prefecture?: string): string {
  if (!address) return '';
  let s = address.replace(/^〒?\d{3}-?\d{4}\s*/, '').trim();
  if (prefecture && s.startsWith(prefecture)) {
    s = s.slice(prefecture.length).trim();
  }
  // Match 市/区/郡+町村/町村
  const m = s.match(/^([^\s\d]+?(?:郡[^\s\d]+?[町村]|市[^\s\d]+?区|[市区町村]))/);
  return m ? m[1] : '';
}

export default function AllFacilitiesListPage() {
  const byPref: Record<string, FacilityBrief[]> = {};
  for (const f of facilities) {
    if (!byPref[f.prefecture]) byPref[f.prefecture] = [];
    byPref[f.prefecture].push(f);
  }

  return (
    <main className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />

      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        {' / '}
        <span>全国 縄文遺跡・博物館一覧</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.heroBadge}>📋 全47都道府県・全{TOTAL_COUNT}カ所を1ページに収録</span>
        <h1 className={styles.h1}>全国{TOTAL_COUNT}カ所の縄文遺跡・博物館一覧（都道府県別）</h1>
        <p className={styles.lead}>
          北海道から沖縄まで、JOMON PORTALに登録されているすべての縄文遺跡・博物館・埋蔵文化財センターを都道府県別に一覧化しました。ページ内検索や目次から目的の施設へすぐ移動できます。
        </p>
        <div className={styles.heroActions}>
          <Link href="/" className={styles.actionBtn}>
            🔍 条件絞り込み検索へ
          </Link>
          <Link href="/pref" className={styles.actionBtn}>
            🗾 都道府県別まとめ
          </Link>
          <Link href="/map" className={styles.actionBtn}>
            🗺 日本地図で見る
          </Link>
          <Link href="/dogu" className={styles.actionBtn}>
            🏺 土偶図鑑
          </Link>
        </div>
      </header>

      {/* 都道府県アンカー目次 */}
      <nav className={styles.toc} aria-label="都道府県別目次">
        <h2 className={styles.tocTitle}>都道府県ジャンプ目次</h2>
        <div className={styles.tocGroups}>
          {REGION_GROUPS.map((rg) => {
            const prefs = PREFECTURES.filter((p) => p.region === rg.key);
            return (
              <div key={rg.key} className={styles.tocGroup}>
                <span className={styles.tocRegion}>{rg.label}</span>
                <div className={styles.tocLinks}>
                  {prefs.map((p) => {
                    const cnt = (byPref[p.name] || []).length;
                    return (
                      <a key={p.slug} href={`#pref-${p.slug}`} className={styles.tocLink}>
                        {p.name}
                        <span className={styles.tocCount}>({cnt})</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </nav>

      {/* 全47都道府県 全件リスト */}
      <div className={styles.sections}>
        {PREFECTURES.map((p) => {
          const list = byPref[p.name] || [];
          if (list.length === 0) return null;
          return (
            <section key={p.slug} id={`pref-${p.slug}`} className={styles.prefSection}>
              <div className={styles.prefHeader}>
                <h2 className={styles.prefTitle}>
                  {p.name}の縄文遺跡・博物館一覧
                  <span className={styles.prefBadge}>{list.length}カ所</span>
                </h2>
                <Link href={`/pref/${p.slug}`} className={styles.prefMoreLink}>
                  {p.name}の特集ページ →
                </Link>
              </div>

              <ul className={styles.facilityList}>
                {list.map((f) => {
                  const typeMeta = getFacilityTypeMeta(f.facilityType);
                  const muni = extractMunicipality(f.address, f.prefecture);
                  return (
                    <li key={f.id} className={styles.facilityRow}>
                      <Link href={`/facility/${f.id}`} className={styles.facilityName}>
                        {f.name}
                      </Link>
                      <span className={styles.rowMeta}>
                        {muni && <span className={styles.muni}>{muni}</span>}
                        {f.tags?.includes("閉館") && (
                          <span
                            className={styles.typePill}
                            style={{
                              backgroundColor: "#334155",
                              color: "#f8fafc",
                              borderColor: "#475569",
                            }}
                          >
                            閉館
                          </span>
                        )}
                        {!f.tags?.includes("閉館") && f.tags?.includes("休館中") && (
                          <span
                            className={styles.typePill}
                            style={{
                              backgroundColor: "#fef2f2",
                              color: "#b91c1c",
                              borderColor: "#fca5a5",
                            }}
                          >
                            休館中
                          </span>
                        )}
                        <span
                          className={styles.typePill}
                          style={{
                            backgroundColor: typeMeta.bg,
                            color: typeMeta.color,
                            borderColor: typeMeta.border,
                          }}
                        >
                          {typeMeta.shortLabel}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <div className={styles.backTopWrap}>
        <a href="#" className={styles.backTopBtn}>
          ↑ ページの先頭（目次）へ戻る
        </a>
      </div>
    </main>
  );
}
