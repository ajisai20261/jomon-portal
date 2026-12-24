import type { Metadata } from 'next';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import { DOGU_ENTRIES } from '@/app/data/dogu';
import DoguExplorer, { type SimpleFacility } from './_components/DoguExplorer';
import styles from './page.module.css';

const DOGU_COUNT = DOGU_ENTRIES.length;
const FACILITY_COUNT = (facilitiesRaw as SimpleFacility[]).length;
const PAGE_URL = 'https://www.jomon-portal.jp/dogu';
const PAGE_TITLE = `🏺 縄文土偶・土製品アイコン図鑑（国宝5体完全収録・縄文くらら・結髪土偶など全${DOGU_COUNT}種） | Jomon Portal`;
const PAGE_DESCRIPTION =
  `国宝土偶5体（縄文のビーナス・仮面の女神・合掌土偶・中空土偶・縄文の女神）をはじめ、遮光器土偶・みみずく土偶・ハート形土偶・縄文くらら・結髪土偶・土偶付き土器イケちゃんなど全${DOGU_COUNT}種の土偶・土製品アイコンから、実物に会える全国の縄文遺跡・博物館を探せるビジュアルガイド。`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: '/dogu',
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
        url: `/images/ogp_jomon_portal.jpg?v=${FACILITY_COUNT}`,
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
    images: [`/images/ogp_jomon_portal.jpg?v=${FACILITY_COUNT}`],
  },
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${PAGE_URL}#collection`,
      name: '縄文土偶アイコン図鑑・会いに行ける博物館ガイド',
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
      inLanguage: 'ja',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: 'https://www.jomon-portal.jp/' },
        { '@type': 'ListItem', position: 2, name: '土偶アイコン図鑑', item: PAGE_URL },
      ],
    },
  ],
};

export default function DoguPage() {
  const facilitiesById: Record<string, SimpleFacility> = {};
  for (const f of facilitiesRaw as SimpleFacility[]) {
    facilitiesById[f.id] = {
      id: f.id,
      name: f.name,
      prefecture: f.prefecture,
      region: f.region,
      description: f.description,
      thumbnail: f.thumbnail,
    };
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
        <span>土偶から遺跡を探す</span>
      </nav>

      <header className={styles.hero}>
        <span className={styles.heroBadge}>
          <img
            src="/images/survivor-icons/dogu_shakoki_v2.png"
            alt=""
            width={16}
            height={16}
            style={{ width: 16, height: 16, objectFit: 'contain', verticalAlign: '-3px', marginRight: 5 }}
          />
          全国を代表する縄文土偶・土製品 全{DOGU_COUNT}種
        </span>
        <h1 className={styles.h1}>土偶に会いに行く</h1>
      </header>

      <DoguExplorer entries={DOGU_ENTRIES} facilitiesById={facilitiesById} />

      <section className={styles.bottomBox}>
        <div>
          <strong style={{ fontSize: '15px', display: 'block', marginBottom: '4px' }}>
            縄文時代の背景やゲームでも土偶を楽しもう
          </strong>
          <span style={{ fontSize: '13px', opacity: 0.9 }}>
            6時期の移り変わりをまとめた総合解説や、守護土偶と旅する無料ゲームも公開中！
          </span>
        </div>
        <div className={styles.bottomActions}>
          <Link href="/survivor" className={styles.ctaPrimary}>
            🎮 縄文サバイバーを遊ぶ
          </Link>
          <Link href="/map" className={styles.ctaGhost}>
            🗺 日本地図で探す
          </Link>
          <Link href="/history" className={styles.ctaGhost}>
            📚 縄文時代 総合解説へ
          </Link>
          <Link href="/" className={styles.ctaGhost}>
            🏛 全国{FACILITY_COUNT}施設一覧へ
          </Link>
        </div>
      </section>
    </main>
  );
}
