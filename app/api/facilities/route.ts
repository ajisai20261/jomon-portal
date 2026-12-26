import { NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { headers } from 'next/headers';
import { getFacilitiesCached } from '@/app/_lib/serverData';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  await headers();
  noStore();

  try {
    const facilities = getFacilitiesCached();
    const response = NextResponse.json(facilities);
    response.headers.set(
      'Cache-Control',
      'no-cache, no-store, max-age=0, must-revalidate, proxy-revalidate'
    );
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '-1');
    response.headers.set('Surrogate-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('[GET /api/facilities] Error:', error);
    return NextResponse.json(
      {
        error: 'Failed to load facilities',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
