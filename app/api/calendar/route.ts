import { NextRequest, NextResponse } from 'next/server';
import { MenuFetcher } from '../../../src/menu-fetcher';
import { generateICalFromMenu } from '../../../src/ical-generator';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const now = new Date();

  const year = parseInt(searchParams.get('year') || '', 10) || now.getFullYear();
  const month = parseInt(searchParams.get('month') || '', 10) || now.getMonth() + 1;

  try {
    const fetcher = new MenuFetcher();
    const menus = await fetcher.fetchMenuWithSurroundingMonths(year, month);
    const icalData = generateICalFromMenu(menus, year, month);

    return new NextResponse(icalData, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="school-lunch-menu-${year}-${String(month).padStart(2, '0')}.ics"`,
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Error generating calendar:', error);
    return NextResponse.json(
      { error: 'Failed to generate calendar data' },
      { status: 500 }
    );
  }
}
