import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_ORG_ID = 213;
const DEFAULT_SITE_ID = 1593;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const orgId = parseInt(searchParams.get('orgId') || '', 10) || DEFAULT_ORG_ID;
  const siteId = parseInt(searchParams.get('siteId') || '', 10) || DEFAULT_SITE_ID;

  try {
    const response = await fetch(
      `https://menus.healthepro.com/api/organizations/${orgId}/sites/${siteId}/menus/`,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch menus: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      },
    });
  } catch (error) {
    console.error('[API /api/menus] Error fetching menus:', error);
    return NextResponse.json(
      { error: 'Failed to fetch menus data' },
      { status: 500 }
    );
  }
}
