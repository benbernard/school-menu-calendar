import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_ORG_ID = 213;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const orgId = parseInt(searchParams.get('orgId') || '', 10) || DEFAULT_ORG_ID;

  try {
    const response = await fetch(
      `https://menus.healthepro.com/api/organizations/${orgId}/sites/list`,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch sites: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      },
    });
  } catch (error) {
    console.error('[API /api/sites] Error fetching sites:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sites data' },
      { status: 500 }
    );
  }
}
