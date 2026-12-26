import { NextRequest, NextResponse } from 'next/server';
import { getActiveEventsCached, getFacilityByIdCached } from '@/app/_lib/serverData';
import { deriveStatus, type DbFacility } from '@/app/_lib/db';

export const revalidate = 300;

interface EventRecord {
  id: string;
  title: string;
  date_start?: string;
  date_end?: string;
  location_id?: string | null;
  facility_name?: string;
  prefecture?: string;
  url?: string;
  category?: string;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { facility } = getFacilityByIdCached<DbFacility>(id);

  if (!facility) {
    return NextResponse.json(
      { error: 'Facility not found', id },
      { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } }
    );
  }

  const activeEvents = getActiveEventsCached<EventRecord>().filter(
    (e) => e.location_id === facility.id || e.facility_name === facility.name
  );

  return NextResponse.json(
    {
      source: 'JOMON PORTAL (https://www.jomon-portal.jp/)',
      id: facility.id,
      name: facility.name,
      region: facility.region,
      prefecture: facility.prefecture,
      facility_type: facility.facilityType || 'museum',
      status: deriveStatus(facility.tags || [], facility.hours || ''),
      address: facility.address,
      lat: facility.lat ?? null,
      lng: facility.lng ?? null,
      hours: facility.hours,
      closed: facility.closed,
      copy: facility.copy,
      description: facility.description,
      tags: facility.tags || [],
      access: facility.access || null,
      official_url: facility.url,
      portal_url: `https://www.jomon-portal.jp/facility/${facility.id}/`,
      icon_url: facility.thumbnail ? `https://www.jomon-portal.jp${facility.thumbnail}` : null,
      active_events: activeEvents,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
