import { NextRequest, NextResponse } from 'next/server';
import { getFacilitiesCached } from '@/app/_lib/serverData';
import { deriveStatus, type DbFacility } from '@/app/_lib/db';

export const revalidate = 300;

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const pref = sp.get('pref')?.trim() || '';
  const region = sp.get('region')?.trim() || '';
  const type = sp.get('type')?.trim() || '';
  const includeMarkers = sp.get('include_markers') === '1' || type === 'marker' || type === 'archive';
  const statusFilter = sp.get('status')?.trim() || 'all';
  const tag = sp.get('tag')?.trim() || '';
  const q = sp.get('q')?.trim().toLowerCase() || '';
  const near = sp.get('near')?.trim() || '';
  const limitRaw = parseInt(sp.get('limit') || '50', 10);
  const offsetRaw = parseInt(sp.get('offset') || '0', 10);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 500) : 50;
  const offset = Number.isFinite(offsetRaw) ? Math.max(offsetRaw, 0) : 0;

  let nearLat: number | null = null;
  let nearLng: number | null = null;
  let nearRadiusKm = 30;
  if (near) {
    const parts = near.split(',').map((s) => parseFloat(s.trim()));
    if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      nearLat = parts[0];
      nearLng = parts[1];
      if (parts.length >= 3 && Number.isFinite(parts[2]) && parts[2] > 0) {
        nearRadiusKm = Math.min(parts[2], 500);
      }
    }
  }

  const all = getFacilitiesCached<DbFacility>();
  const matched: Array<{ facility: DbFacility; status: string; distanceKm?: number }> = [];

  for (const f of all) {
    if (!includeMarkers && (f.facilityType === 'marker' || f.facilityType === 'archive')) continue;
    if (pref && f.prefecture !== pref) continue;
    if (region && f.region !== region) continue;
    if (type && f.facilityType !== type) continue;

    const st = deriveStatus(f.tags || [], f.hours || '');
    if (statusFilter !== 'all' && st !== statusFilter) continue;

    if (tag && !(f.tags || []).includes(tag)) continue;

    if (q) {
      const hay = `${f.name} ${f.prefecture} ${f.address} ${f.copy} ${f.description} ${(f.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }

    let distanceKm: number | undefined;
    if (nearLat !== null && nearLng !== null) {
      if (typeof f.lat !== 'number' || typeof f.lng !== 'number') continue;
      distanceKm = Math.round(haversineKm(nearLat, nearLng, f.lat, f.lng) * 10) / 10;
      if (distanceKm > nearRadiusKm) continue;
    }

    matched.push({ facility: f, status: st, distanceKm });
  }

  if (nearLat !== null && nearLng !== null) {
    matched.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  }

  const total = matched.length;
  const page = matched.slice(offset, offset + limit).map(({ facility: f, status, distanceKm }) => ({
    id: f.id,
    name: f.name,
    region: f.region,
    prefecture: f.prefecture,
    facility_type: f.facilityType || 'museum',
    status,
    address: f.address,
    lat: f.lat ?? null,
    lng: f.lng ?? null,
    distance_km: distanceKm ?? null,
    hours: f.hours,
    closed: f.closed,
    copy: f.copy,
    description: f.description,
    tags: f.tags || [],
    access: f.access || null,
    official_url: f.url,
    portal_url: `https://www.jomon-portal.jp/facility/${f.id}/`,
    icon_url: f.thumbnail ? `https://www.jomon-portal.jp${f.thumbnail}` : null,
  }));

  return NextResponse.json(
    {
      source: 'JOMON PORTAL (https://www.jomon-portal.jp/)',
      total,
      limit,
      offset,
      note: 'For original artifact icons, interactive maps, nearby sites, and Jomon Stamp Book, link users to each item portal_url.',
      items: page,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
