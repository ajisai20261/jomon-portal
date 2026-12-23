import { unstable_noStore as noStore } from "next/cache";
import PageContent from './_components/PageContent';
import type { FacilityType } from './data/facilityTypes';
import { getActiveEventsCached, getFacilitiesCached, getNewsCached } from './_lib/serverData';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface Facility {
  id: string;
  name: string;
  region: string;
  prefecture: string;
  lat: number;
  lng: number;
  tags: string[];
  thumbnail?: string;
  description?: string;
  copy?: string;
  facilityType?: FacilityType;
  [key: string]: unknown;
}

interface JomonEvent {
  id: string;
  title: string;
  date_start: string;
  date_end?: string;
  time?: string;
  location?: string;
  facility_name?: string;
  prefecture?: string;
  region?: string;
  url?: string;
  category?: string;
  description?: string;
}

interface JomonNews {
  id: string;
  title: string;
  url: string;
  source_name: string;
  published_at: string;
  category: string;
  prefecture?: string;
}

function loadDataSync() {
  noStore();
  const rawFacilities = getFacilitiesCached<Facility>();
  // トップページ一覧・検索に必要な項目だけにスリム化してRSC転送量を大幅削減
  const facilities: Facility[] = rawFacilities.map((f) => ({
    id: f.id,
    name: f.name,
    region: f.region,
    prefecture: f.prefecture,
    lat: f.lat,
    lng: f.lng,
    tags: f.tags,
    thumbnail: f.thumbnail,
    copy: f.copy,
    // トップHTMLの肥大化を防ぐため、検索用の短い抜粋のみを転送（全文は詳細ページで表示）
    description: f.description ? f.description.slice(0, 120) : undefined,
    facilityType: f.facilityType,
  }));
  const events = getActiveEventsCached<JomonEvent>();
  const news = getNewsCached<JomonNews>().slice(0, 6);

  return {
    facilities,
    events,
    news,
  };
}

export default async function Home() {
  const { facilities, events, news } = loadDataSync();
  const SITE_URL = "https://www.jomon-portal.jp";
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/#collection`,
    url: SITE_URL,
    name: `全国${facilities.length}カ所の縄文遺跡・博物館一覧｜JOMON PORTAL`,
    description: `全国${facilities.length}カ所の縄文遺跡・考古博物館を都道府県や世界遺産・国宝・土偶・貝塚などの特徴から検索できる総合データベース。`,
    inLanguage: "ja",
    mainEntity: {
      "@type": "ItemList",
      name: "全国の主な縄文遺跡・博物館",
      numberOfItems: facilities.length,
      itemListElement: facilities.slice(0, 30).map((f, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: f.name,
        url: `${SITE_URL}/facility/${f.id}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <PageContent facilitiesData={facilities} eventsData={events} newsData={news} />
    </>
  );
}
