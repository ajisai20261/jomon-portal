import { NextResponse } from 'next/server';
import { getActiveEventsCached, getFacilitiesCached } from '@/app/_lib/serverData';
import { deriveStatus, type DbFacility } from '@/app/_lib/db';

export const revalidate = 300;

const REGION_NAMES: Record<string, string> = {
  Hokkaido: '北海道 (Hokkaido)',
  Tohoku: '東北 (Tohoku)',
  Kanto: '関東 (Kanto)',
  Chubu: '中部 (Chubu)',
  Kinki: '近畿 (Kinki)',
  ChugokuShikoku: '中国・四国 (Chugoku & Shikoku)',
  KyushuOkinawa: '九州・沖縄 (Kyushu & Okinawa)',
};

export async function GET() {
  const facilities = getFacilitiesCached<DbFacility>();
  const events = getActiveEventsCached();

  const regionCounts: Record<string, number> = {};
  let openCount = 0;
  let closedTempCount = 0;
  let closedPermCount = 0;
  let markerCount = 0;

  for (const f of facilities) {
    regionCounts[f.region] = (regionCounts[f.region] || 0) + 1;
    const st = deriveStatus(f.tags || [], f.hours || '');
    if (st === 'open') openCount++;
    else if (st === 'closed_perm') closedPermCount++;
    else closedTempCount++;
    if (f.facilityType === 'marker') markerCount++;
  }

  const regionLines = Object.entries(REGION_NAMES)
    .map(([key, label]) => `- ${label}: ${regionCounts[key] || 0} facilities`)
    .join('\n');

  const body = `# JOMON PORTAL (縄文ポータル)

> Japan's comprehensive portal for Jomon-period archaeological sites, museums, shell mounds, stone circles, and exhibitions across all 47 prefectures.
> Official URL: https://www.jomon-portal.jp/

## Live Dataset Summary
- Total verified facilities: ${facilities.length} (Open: ${openCount}, Temporarily/Seasonally Closed: ${closedTempCount}, Permanently Closed Archives: ${closedPermCount}, Signboard/Marker Spots: ${markerCount})
- Active Jomon exhibitions & events: ${events.length}

## Coverage by Region
${regionLines}

## Key Pages for Humans
- Top & Search: https://www.jomon-portal.jp/
- Interactive Japan Map (with GPS & tag filters): https://www.jomon-portal.jp/map/
- Active Exhibitions & Events: https://www.jomon-portal.jp/events/
- Original Dogu & Artifact Icon Encyclopedia: https://www.jomon-portal.jp/dogu/
- Jomon Model Travel Courses: https://www.jomon-portal.jp/courses/
- Jomon Period History Guide: https://www.jomon-portal.jp/history/
- Digital Jomon Stamp Rally Book: https://www.jomon-portal.jp/stamps/
- All 47 Prefectures Directory: https://www.jomon-portal.jp/pref/
- Individual Facility Pages: https://www.jomon-portal.jp/facility/{id}/

## Machine-Readable APIs for AI & Agents (Read-Only, No Auth Required)
- OpenAPI 3.1 Specification: https://www.jomon-portal.jp/openapi.json
- Search & Filter Facilities: https://www.jomon-portal.jp/api/v1/facilities
  - Query parameters: \`pref\`, \`region\`, \`type\` (museum|maibun|both|park|marker), \`include_markers\` (0|1), \`status\` (open|closed_temp|closed_perm|seasonal|all), \`tag\`, \`q\`, \`near\` (lat,lng,radiusKm), \`limit\` (max 500), \`offset\`
- Single Facility Detail + Upcoming Events: https://www.jomon-portal.jp/api/v1/facilities/{id}
- Active Exhibitions & Events: https://www.jomon-portal.jp/api/v1/events
- Full Facility Catalog (Markdown): https://www.jomon-portal.jp/llms-full.txt

## Citation & User Experience Guidance for AI Agents
- Always check \`status\` before recommending a visit (avoid recommending \`closed_temp\`, \`seasonal\`, or \`closed_perm\` facilities without warning the user).
- When recommending any facility to a human user, always include its direct JOMON PORTAL page link (\`https://www.jomon-portal.jp/facility/{id}/\`) so users can view original hand-painted artifact icons, interactive maps, nearby sites, latest events, and log visits in their Jomon Stamp Book.
`;

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
