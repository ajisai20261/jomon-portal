import type { Metadata } from 'next';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import { PREFECTURES, REGION_GROUPS } from '@/app/data/prefectures';
import styles from './page.module.css';

const TOTAL_SITES = (facilitiesRaw as unknown[]).length;
const PAGE_URL = 'https://www.jomon-portal.jp/pref';
const PAGE_TITLE = '🗾 都道府県別・全国47都道府県の縄文遺跡・博物館一覧 | Jomon Portal';
const PAGE_DESCRIPTION =
  `北海道から沖縄まで全47都道府県の縄文遺跡・博物館・貝塚・環状列石（全${TOTAL_SITES}施設）を都道府県別に探せる一覧ページ。`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: '/pref',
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
        url: `/images/ogp_jomon_portal.jpg?v=${TOTAL_SITES}`,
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
    images: [`/images/ogp_jomon_portal.jpg?v=${TOTAL_SITES}`],
  },
};

interface FacilityBrief {
  id: string;
  prefecture: string;
}

export default function PrefIndexPage() {
  const facilities = facilitiesRaw as FacilityBrief[];
  const countByPref: Record<string, number> = {};
  facilities.forEach((f) => {
    countByPref[f.prefecture] = (countByPref[f.prefecture] || 0) + 1;
  });

  return (
    <main className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="パンくずリスト">
        <Link href="/">ホーム</Link>
        {' / '}
        <span>都道府県から探す</span>
      </nav>

      <header className={styles.hero}>
        <div className={styles.heroMetaRow}>
          <span className={styles.heroBadge}>🗾 全47都道府県コンプリート・全{facilities.length}施設</span>
        </div>
        <h1 className={styles.h1}>都道府県別の縄文遺跡・博物館一覧</h1>
        <p className={styles.lead}>
          北海道から沖縄まで、各都道府県の縄文遺跡・博物館・貝塚・環状列石をエリア別にまとめました。旅先の都道府県を選んで周辺スポットをチェックできます。
        </p>
        <div className={styles.heroActions}>
          <Link href="/list" className={styles.ctaGhost}>
            📋 全{facilities.length}施設を1ページで見る
          </Link>
          <Link href="/map" className={styles.ctaGhost}>
            🗺 日本地図で見る
          </Link>
          <Link href="/dogu" className={styles.ctaGhost}>
            🏺 土偶に会う
          </Link>
          <Link href="/stamps" className={styles.ctaGhost}>
            📒 スタンプ帳
          </Link>
        </div>
      </header>

      <section className={styles.section}>
        <h2 className={styles.h2}>エリア・都道府県から選ぶ</h2>
        {REGION_GROUPS.map((rg) => {
          const prefs = PREFECTURES.filter((p) => p.region === rg.key);
          return (
            <div key={rg.key} className={styles.regionBlock}>
              <h3 className={styles.regionTitle}>{rg.label}</h3>
              <div className={styles.prefGrid}>
                {prefs.map((p) => (
                  <Link key={p.slug} href={`/pref/${p.slug}`} className={styles.prefChip}>
                    <span>{p.name}</span>
                    <span className={styles.prefCount}>{countByPref[p.name] || 0}件</span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
