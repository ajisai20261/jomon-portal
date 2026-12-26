import { NextResponse } from 'next/server';
import { getFacilitiesCached } from '@/app/_lib/serverData';
import { deriveStatus, type DbFacility } from '@/app/_lib/db';

export const revalidate = 600;

export async function GET() {
  const facilities = getFacilitiesCached<DbFacility>();
  const byPref = new Map<string, DbFacility[]>();

  for (const f of facilities) {
    const arr = byPref.get(f.prefecture) || [];
    arr.push(f);
    byPref.set(f.prefecture, arr);
  }

  const lines: string[] = [
    `# JOMON PORTAL — Complete Facility Directory (${facilities.length} sites)`,
    '',
    '> Structured index of all verified Jomon archaeological facilities in Japan.',
    '> API: https://www.jomon-portal.jp/api/v1/facilities | OpenAPI: https://www.jomon-portal.jp/openapi.json',
    '',
  ];

  for (const [pref, items] of byPref.entries()) {
    lines.push(`## ${pref} (${items.length})`);
    for (const f of items) {
      const status = deriveStatus(f.tags || [], f.hours || '');
      const statusBadge =
        status === 'open'
          ? 'open'
          : status === 'seasonal'
          ? 'seasonal_closed'
          : status === 'closed_temp'
          ? 'temporarily_closed'
          : 'permanently_closed';
      const rank = f.access?.rank ? ` | Rank:${f.access.rank}` : '';
      const tags = (f.tags || []).length ? ` | Tags:${f.tags.join(',')}` : '';
      lines.push(
        `- [${f.id}] ${f.name} (${f.facilityType || 'museum'} | ${statusBadge}${rank}${tags}) — ${f.copy} | https://www.jomon-portal.jp/facility/${f.id}/`
      );
    }
    lines.push('');
  }

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
