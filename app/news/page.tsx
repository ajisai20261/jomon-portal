import type { Metadata } from 'next';
import { unstable_noStore as noStore } from 'next/cache';
import { headers } from 'next/headers';
import fs from 'fs';
import path from 'path';
import NewsClient, { type JomonNewsItem } from './_components/NewsClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: '縄文ニュース速報｜発掘・新発見・研究・文化財の最新情報',
  description:
    '日本全国の縄文遺跡の発掘速報・土偶や縄文土器の新発見・DNAや黒曜石の最新研究・国宝や史跡指定などの報道ニュースを毎朝自動収集して一覧掲載。観るだけで縄文の最新動向がわかります。',
  alternates: {
    canonical: '/news',
  },
  openGraph: {
    title: '縄文ニュース速報｜JOMON PORTAL',
    description:
      '全国の縄文遺跡の発掘速報・新発見・研究・文化財指定ニュースを毎朝自動更新でお届けします。',
    url: 'https://www.jomon-portal.jp/news',
    type: 'website',
  },
};

function resolveDataPath(filename: string): string {
  const prodPath = `/root/jomon-portal/app/data/${filename}`;
  if (fs.existsSync(prodPath)) return prodPath;
  return path.join(process.cwd(), 'app', 'data', filename);
}

function loadNewsSync(): JomonNewsItem[] {
  headers();
  noStore();
  try {
    const filePath = resolveDataPath('jomon-news.json');
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JomonNewsItem[]) : [];
  } catch (err) {
    console.error('[news/page.tsx] Failed to load jomon-news.json:', err);
    return [];
  }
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
