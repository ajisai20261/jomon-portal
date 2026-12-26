import type { Metadata } from 'next';
import Link from 'next/link';
import { getFacilitiesCached } from '@/app/_lib/serverData';
import JomonMapClient, { type MapFacility } from './_components/JomonMapClient';
import styles from './page.module.css';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const totalSites = getFacilitiesCached().length;
  const pageUrl = 'https://www.jomon-portal.jp/map';
  const pageTitle = `🗺 日本列島 縄文遺跡マップ（全国${totalSites}施設・現在地対応） | Jomon Portal`;
  const pageDescription = `北海道から沖縄まで全国${totalSites}の縄文遺跡・博物館・貝塚・環状列石を日本地図から探せるインタラクティブマップ。世界遺産・国宝・土偶での絞り込みや現在地からの周辺探索にも対応。`;

  return {
    title: {
      absolute: pageTitle,
    },
    description: pageDescription,
    alternates: {
      canonical: '/map',
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: pageUrl,
      type: 'website',
      siteName: 'JOMON PORTAL（縄文ポータル）',
      locale: 'ja_JP',
      images: [
        {
          url: `/images/ogp_jomon_portal.jpg?v=${totalSites}`,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@Jomon_Portal',
      creator: '@Jomon_Portal',
      title: pageTitle,
      description: pageDescription,
      images: [`/images/ogp_jomon_portal.jpg?v=${totalSites}`],
    },
  };
}

export default function MapPage() {
  const facilities: MapFacility[] = getFacilitiesCached<MapFacility>()
    .filter((f) => f.facilityType !== 'archive')
    .map((f) => ({
    id: f.id,
    name: f.name,
    prefecture: f.prefecture,
    region: f.region,
    lat: f.lat,
    lng: f.lng,
    tags: f.tags || [],
    facilityType: f.facilityType,
    description: f.description ? f.description.slice(0, 90) : '',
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
