import type { Metadata } from 'next';
import { unstable_noStore as noStore } from 'next/cache';
import { headers } from 'next/headers';
import fs from 'fs';
import path from 'path';
import EventsClient, { type JomonEvent } from './_components/EventsClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: '縄文イベント情報｜JOMON PORTAL',
  description:
    '日本全国の縄文遺跡・博物館・資料館で開催される企画展・特別展・講演会・体験イベントの最新情報一覧。公式Xの遺跡・博物館リストから毎日自動更新しています。',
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
  return <EventsClient initialEvents={events} />;
}
