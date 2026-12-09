import type { Metadata } from 'next';
import { unstable_noStore as noStore } from 'next/cache';
import { headers } from 'next/headers';
import fs from 'fs';
import path from 'path';
import EventsClient, { type JomonEvent } from './_components/EventsClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: '縄文イベント情報・企画展カレンダー',
  description:
    '日本全国の縄文遺跡・博物館・資料館で開催される企画展・特別展・講演会・体験イベントの最新情報一覧。全国の公式サイトから毎日自動更新しています。',
  alternates: {
    canonical: '/events',
  },
  openGraph: {
    title: '縄文イベント情報・企画展カレンダー｜JOMON PORTAL',
    description:
      '日本全国の縄文遺跡・博物館・資料館で開催される企画展・特別展・講演会・体験イベントの最新情報一覧。',
    url: 'https://www.jomon-portal.jp/events',
    type: 'website',
  },
};

function resolveDataPath(filename: string): string {
  const prodPath = `/root/jomon-portal/app/data/${filename}`;
  if (fs.existsSync(prodPath)) return prodPath;
  return path.join(process.cwd(), 'app', 'data', filename);
}

interface FacilityBrief {
  id: string;
  name: string;
  address?: string;
  thumbnail?: string;
  url?: string;
}

function loadFacilitiesMapSync(): Map<string, FacilityBrief> {
  try {
    const filePath = resolveDataPath('facilities.json');
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    if (!Array.isArray(parsed)) return new Map();
    return new Map((parsed as FacilityBrief[]).map((f) => [f.id, f]));
  } catch {
    return new Map();
  }
}

function loadEventsSync(): JomonEvent[] {
  headers();
  noStore();
  try {
    const filePath = resolveDataPath('events.json');
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JomonEvent[]) : [];
  } catch (err) {
    console.error('[events/page.tsx] Failed to load events:', err);
    return [];
  }
}

export default async function EventsPage() {
  const events = loadEventsSync();
  const facilitiesMap = loadFacilitiesMapSync();
  const BASE_URL = 'https://www.jomon-portal.jp';
  const DEFAULT_EVENT_IMAGE = `${BASE_URL}/images/ogp_jomon_portal.jpg`;

  const jstNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const todayJst = jstNow.toISOString().slice(0, 10);
  const activeEventsForJsonLd = events.filter((ev) => (ev.date_end || ev.date_start) >= todayJst);

  const eventListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '全国の縄文イベント・企画展一覧',
    itemListElement: activeEventsForJsonLd.slice(0, 20).map((ev, index) => {
      const fac = ev.location_id ? facilitiesMap.get(ev.location_id) : undefined;
      const orgName = ev.facility_name || fac?.name || ev.prefecture || '縄文関連施設';
      const eventUrl = ev.url || `${BASE_URL}/events`;
      const eventImages = fac?.thumbnail
        ? [`${BASE_URL}${fac.thumbnail}`, DEFAULT_EVENT_IMAGE]
        : [DEFAULT_EVENT_IMAGE];

      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Event',
          name: ev.title,
          startDate: ev.date_start,
          endDate: ev.date_end || ev.date_start,
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          eventStatus: 'https://schema.org/EventScheduled',
          image: eventImages,
          location: {
            '@type': 'Place',
            name: orgName,
            address: {
              '@type': 'PostalAddress',
              addressRegion: ev.prefecture || '日本',
              streetAddress: fac?.address || ev.prefecture || '日本',
              addressCountry: 'JP',
            },
          },
          organizer: {
            '@type': 'Organization',
            name: orgName,
            url: fac?.url || eventUrl,
          },
          performer: {
            '@type': 'Organization',
            name: orgName,
          },
          offers: {
            '@type': 'Offer',
            url: eventUrl,
            price: '0',
            priceCurrency: 'JPY',
            availability: 'https://schema.org/InStock',
            validFrom: ev.date_start,
          },
          description: ev.description || ev.title,
          url: eventUrl,
        },
      };
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventListJsonLd) }}
      />
      <EventsClient initialEvents={events} />
    </>
  );
}
