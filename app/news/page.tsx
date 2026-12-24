import type { Metadata } from 'next';
import { unstable_noStore as noStore } from 'next/cache';
import NewsClient, { type JomonNewsItem } from './_components/NewsClient';
import { getNewsCached } from '../_lib/serverData';
import facilitiesRaw from '@/app/data/facilities.json';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const FACILITY_COUNT = facilitiesRaw.length;
const NEWS_OG_TITLE = '縄文ニュース速報｜JOMON PORTAL';
const NEWS_OG_DESC = `全国の縄文遺跡（全${FACILITY_COUNT}カ所収録）の発掘速報・新発見・研究・文化財指定ニュースを毎朝自動更新でお届けします。`;
const NEWS_OG_IMAGE = `/images/ogp_jomon_portal.jpg?v=${FACILITY_COUNT}`;

export const metadata: Metadata = {
  title: '縄文ニュース速報｜発掘・新発見・研究・文化財の最新情報',
  description:
    '日本全国の縄文遺跡の発掘速報・土偶や縄文土器の新発見・DNAや黒曜石の最新研究・国宝や史跡指定などの報道ニュースを毎朝自動収集して一覧掲載。観るだけで縄文の最新動向がわかります。',
  alternates: {
    canonical: '/news',
  },
  openGraph: {
    title: NEWS_OG_TITLE,
    description: NEWS_OG_DESC,
    url: 'https://www.jomon-portal.jp/news',
    type: 'website',
    siteName: 'JOMON PORTAL（縄文ポータル）',
    locale: 'ja_JP',
    images: [{ url: NEWS_OG_IMAGE, width: 1200, height: 630, alt: NEWS_OG_TITLE }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Jomon_Portal',
    creator: '@Jomon_Portal',
    title: NEWS_OG_TITLE,
    description: NEWS_OG_DESC,
    images: [NEWS_OG_IMAGE],
  },
};

function loadNewsSync(): JomonNewsItem[] {
  noStore();
  return getNewsCached<JomonNewsItem>();
}

export default function NewsPage() {
  const news = loadNewsSync();
  const BASE_URL = 'https://www.jomon-portal.jp';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ホーム', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: '縄文ニュース速報', item: `${BASE_URL}/news` },
    ],
  };

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '縄文ニュース速報｜JOMON PORTAL',
    description: '全国の縄文時代関連の発掘・新発見・研究・文化財指定ニュース一覧',
    url: `${BASE_URL}/news`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: news.slice(0, 20).map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: item.url,
        name: item.title,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <NewsClient news={news} />
    </>
  );
}
