import { NextResponse } from 'next/server';

export const revalidate = 3600;

export async function GET() {
  const spec = {
    openapi: '3.1.0',
    info: {
      title: 'JOMON PORTAL Public API',
      version: '1.0.0',
      description:
        'Read-only structured API for searching Jomon-period museums, archaeological sites, shell mounds, stone circles, and active exhibitions across Japan. Always link human users to each item portal_url.',
      contact: {
        name: 'JOMON PORTAL',
        url: 'https://www.jomon-portal.jp/',
      },
    },
    servers: [{ url: 'https://www.jomon-portal.jp' }],
    paths: {
      '/api/v1/facilities': {
        get: {
          operationId: 'listFacilities',
          summary: 'Search and filter Jomon facilities across Japan',
          parameters: [
            { name: 'pref', in: 'query', schema: { type: 'string' }, description: 'Japanese prefecture name (e.g. 長野県, 北海道)' },
            {
              name: 'region',
              in: 'query',
              schema: {
                type: 'string',
                enum: ['Hokkaido', 'Tohoku', 'Kanto', 'Chubu', 'Kinki', 'ChugokuShikoku', 'KyushuOkinawa'],
              },
            },
            {
              name: 'type',
              in: 'query',
              schema: { type: 'string', enum: ['museum', 'maibun', 'both', 'park', 'marker'] },
            },
            {
              name: 'include_markers',
              in: 'query',
              schema: { type: 'string', enum: ['0', '1'] },
              description: 'Include signboard/marker-only spots (default 0)',
            },
            {
              name: 'status',
              in: 'query',
              schema: { type: 'string', enum: ['open', 'closed_temp', 'closed_perm', 'seasonal', 'all'] },
              description: 'Filter by operating status (use "open" to avoid closed sites)',
            },
            { name: 'tag', in: 'query', schema: { type: 'string' }, description: 'Tag filter (e.g. 土偶, 入館無料, 駅チカ, 体験可)' },
            { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Keyword search across name, address, copy, description, tags' },
            {
              name: 'near',
              in: 'query',
              schema: { type: 'string' },
              description: 'Proximity search as "lat,lng,radiusKm" (e.g. "35.68,139.76,30")',
            },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50, maximum: 500 } },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
          ],
          responses: {
            '200': { description: 'Paginated list of matching Jomon facilities' },
          },
        },
      },
      '/api/v1/facilities/{id}': {
        get: {
          operationId: 'getFacilityById',
          summary: 'Get full details and active exhibitions for a single facility',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Facility details with active_events' },
            '404': { description: 'Facility not found' },
          },
        },
      },
      '/api/v1/events': {
        get: {
          operationId: 'listActiveEvents',
          summary: 'List currently active and upcoming Jomon exhibitions and events',
          parameters: [
            { name: 'pref', in: 'query', schema: { type: 'string' } },
            { name: 'region', in: 'query', schema: { type: 'string' } },
            { name: 'q', in: 'query', schema: { type: 'string' } },
          ],
          responses: {
            '200': { description: 'List of active Jomon events' },
          },
        },
      },
    },
  };

  return NextResponse.json(spec, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
