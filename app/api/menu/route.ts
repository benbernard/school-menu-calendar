import { NextRequest, NextResponse } from 'next/server';
import { MenuFetcher } from '../../../src/menu-fetcher';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const now = new Date();

  const year = parseInt(searchParams.get('year') || '', 10) || now.getFullYear();
  const month = parseInt(searchParams.get('month') || '', 10) || now.getMonth() + 1;
  const includeSurrounding = searchParams.get('includeSurrounding') !== 'false';

  try {
    const fetcher = new MenuFetcher();
    const menus = includeSurrounding
      ? await fetcher.fetchMenuWithSurroundingMonths(year, month)
      : await fetcher.fetchMenu(year, month);

    return NextResponse.json(menus, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('[API /api/menu] Error fetching menu:', error);
    console.error('[API /api/menu] Request parameters:', { year, month, includeSurrounding });
    if (error instanceof Error) {
      console.error('[API /api/menu] Error message:', error.message);
      console.error('[API /api/menu] Error stack:', error.stack);
    }
    return NextResponse.json(
      { error: 'Failed to fetch menu data' },
      { status: 500 }
    );
  }
}
