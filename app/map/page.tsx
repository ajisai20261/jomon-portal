import type { Metadata } from 'next';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import JomonMapClient, { type MapFacility } from './_components/JomonMapClient';
import styles from './page.module.css';

const TOTAL_SITES = (facilitiesRaw as unknown[]).length;
const PAGE_URL = 'https://www.jomon-portal.jp/map';
const PAGE_TITLE = `🗺 日本列島 縄文遺跡マップ（全国${TOTAL_SITES}施設・現在地対応） | Jomon Portal`;
const PAGE_DESCRIPTION =
  `北海道から沖縄まで全国${TOTAL_SITES}の縄文遺跡・博物館・貝塚・環状列石を日本地図から探せるインタラクティブマップ。世界遺産・国宝・土偶での絞り込みや現在地からの周辺探索にも対応。`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: '/map',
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

export default function MapPage() {
  const facilities: MapFacility[] = (facilitiesRaw as MapFacility[]).map((f) => ({
    id: f.id,
    name: f.name,
    prefecture: f.prefecture,
    region: f.region,
    lat: f.lat,
    lng: f.lng,
    tags: f.tags || [],
    facilityType: f.facilityType,
    description: f.description,
    thumbnail: f.thumbnail,
  }));

  return (
    <main className={styles.page}>
      <div className={styles.topNav}>
        <nav className={styles.breadcrumb} aria-label="パンくずリスト">
          <Link href="/">ホーム</Link>
          {' / '}
          <span>日本列島 縄文遺跡マップ</span>
        </nav>
        <div className={styles.navPills}>
          <Link href="/dogu" className={styles.navPill}>
            <img
              src="/images/survivor-icons/dogu_shakoki.png"
              alt=""
              width={15}
              height={15}
              style={{ width: 15, height: 15, objectFit: 'contain', verticalAlign: '-3px', marginRight: 4 }}
            />
            土偶に会う
          </Link>
          <Link href="/stamps" className={styles.navPill}>
            📒 スタンプ帳
          </Link>
          <Link href="/history" className={styles.navPill}>
            📚 歴史解説
          </Link>
        </div>
      </div>

      <header className={styles.header}>
        <h1 className={styles.h1}>🗺 日本列島 縄文遺跡マップ（全国{facilities.length}施設）</h1>
        <p className={styles.lead}>
          全国の実在する縄文遺跡・博物館を地図から直感的に探せます。旅行先の周辺遺跡チェックや、世界遺産・国宝・土偶スポット巡りにお役立てください。
        </p>
      </header>

      <JomonMapClient facilities={facilities} />
    </main>
  );
}
