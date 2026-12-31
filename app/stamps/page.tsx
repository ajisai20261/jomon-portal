import type { Metadata } from 'next';
import Link from 'next/link';
import facilitiesRaw from '@/app/data/facilities.json';
import StampsClient, { type StampFacility } from './_components/StampsClient';
import styles from './page.module.css';

interface RawFacility {
  id: string;
  name: string;
  prefecture: string;
  region: string;
  facilityType?: string;
  thumbnail?: string;
  tags?: string[];
}

const rawList = facilitiesRaw as RawFacility[];
const VISITABLE_SITES = rawList.filter(
  (f) => f.facilityType !== 'archive' && !f.tags?.includes('閉館')
).length;
const PAGE_URL = 'https://www.jomon-portal.jp/stamps';
const PAGE_TITLE = `📒 私の縄文スタンプ帳（全国${VISITABLE_SITES}の見学可能スポット制覇率チェック） | Jomon Portal`;
const PAGE_DESCRIPTION =
  `会員登録不要・ブラウザ保存で使える全国${VISITABLE_SITES}の見学可能な縄文遺跡・博物館スタンプ帳。「行った！」「行きたい！」を記録して地方別の制覇率や称号をチェックし、復元用URLでバックアップ・Xシェアができます。`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: '/stamps',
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
        url: `/images/ogp_jomon_portal.jpg?v=${VISITABLE_SITES}`,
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
    images: [`/images/ogp_jomon_portal.jpg?v=${VISITABLE_SITES}`],
  },
};

export default function StampsPage() {
  const facilities: StampFacility[] = rawList.map((f) => ({
    id: f.id,
    name: f.name,
    prefecture: f.prefecture,
    region: f.region,
    facilityType: f.facilityType || 'museum',
    isClosed: Boolean(f.tags?.includes('閉館')),
    thumbnail: f.thumbnail,
  }));

  return (
    <main className={styles.page}>
      <div className={styles.topNav}>
        <nav className={styles.breadcrumb} aria-label="パンくずリスト">
          <Link href="/">ホーム</Link>
          {' / '}
          <span>縄文スタンプ帳</span>
        </nav>
        <div className={styles.navPills}>
          <Link href="/map" className={styles.navPill}>
            🗺 地図で探す
          </Link>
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
        </div>
      </div>

      <StampsClient facilities={facilities} />
    </main>
  );
}
