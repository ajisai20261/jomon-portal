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

function resolveEventsPath(): string {
  const prodPath = '/root/jomon-portal/app/data/events.json';
  if (fs.existsSync(prodPath)) return prodPath;
  return path.join(process.cwd(), 'app', 'data', 'events.json');
}

function loadEventsSync(): JomonEvent[] {
  headers();
  noStore();
  try {
    const filePath = resolveEventsPath();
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
  const eventListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '全国の縄文イベント・企画展一覧',
    itemListElement: events.slice(0, 20).map((ev, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Event',
        name: ev.title,
        startDate: ev.date_start,
        endDate: ev.date_end || ev.date_start,
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        location: {
          '@type': 'Place',
          name: ev.facility_name || ev.prefecture || '縄文関連施設',
          address: ev.prefecture || '日本',
        },
        description: ev.description || ev.title,
        url: ev.url || 'https://www.jomon-portal.jp/events',
      },
    })),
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
