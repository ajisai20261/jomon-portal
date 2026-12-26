import { NextRequest, NextResponse } from 'next/server';
import { getActiveEventsCached } from '@/app/_lib/serverData';

export const revalidate = 300;

interface EventRecord {
  id: string;
  title: string;
  date_start?: string;
  date_end?: string;
  location_id?: string | null;
  facility_name?: string;
  prefecture?: string;
  region?: string;
  url?: string;
  category?: string;
  description?: string;
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const pref = sp.get('pref')?.trim() || '';
  const region = sp.get('region')?.trim() || '';
  const q = sp.get('q')?.trim().toLowerCase() || '';

  const all = getActiveEventsCached<EventRecord>();
  const filtered = all.filter((e) => {
    if (pref && e.prefecture !== pref) return false;
    if (region && e.region !== region) return false;
    if (q) {
      const hay = `${e.title || ''} ${e.facility_name || ''} ${e.prefecture || ''} ${e.description || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json(
    {
      source: 'JOMON PORTAL (https://www.jomon-portal.jp/events/)',
      total: filtered.length,
      items: filtered.map((e) => ({
        ...e,
        portal_facility_url: e.location_id
          ? `https://www.jomon-portal.jp/facility/${e.location_id}/`
          : null,
      })),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
