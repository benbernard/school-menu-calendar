import { createEvents, type EventAttributes } from 'ics';
import type { DailyMenus } from './types';

export function generateICalFromMenu(menus: DailyMenus, _year: number, _month: number): string {
  const events: EventAttributes[] = [];

  for (const [dateStr, dayMenu] of Object.entries(menus)) {
    // Skip days with no menu items
    if (Object.keys(dayMenu.categories).length === 0) {
      continue;
    }

    // Parse date (format: YYYY-MM-DD)
    const [y, m, d] = dateStr.split('-').map(Number);

    // Build description from categories, with entree categories first
    const description = Object.entries(dayMenu.categories)
      .sort(([categoryA], [categoryB]) => {
        const aIsEntree = categoryA.toLowerCase().includes('entree');
        const bIsEntree = categoryB.toLowerCase().includes('entree');
        if (aIsEntree && !bIsEntree) return -1;
        if (!aIsEntree && bIsEntree) return 1;
        return 0;
      })
      .map(([category, items]) => {
        if (items.length === 0) return '';
        return `${category}:\n${items.map((item) => `  - ${item}`).join('\n')}`;
      })
      .filter(Boolean)
      .join('\n\n');

    // Create all-day event for lunch menu
    events.push({
      start: [y, m, d],
      duration: { days: 1 },
      title: `School Lunch Menu - ${dayMenu.dayOfWeek}`,
      description: description,
      status: 'CONFIRMED',
      busyStatus: 'FREE',
      transp: 'TRANSPARENT',
      categories: ['School', 'Lunch Menu'],
      classification: 'PUBLIC',
    });
  }

  const { error, value } = createEvents(events);

  if (error) {
    throw new Error(`Failed to generate iCal: ${error.message}`);
  }

  // Add calendar properties for better display in calendar apps
  const calendarData = (value || '').replace(
    'BEGIN:VCALENDAR',
    'BEGIN:VCALENDAR\r\n' +
      'X-WR-CALNAME:Terrace Park Lunch Menu\r\n' +
      'X-WR-CALDESC:Daily lunch menu for Terrace Park Elementary School\r\n' +
      'X-WR-TIMEZONE:America/Los_Angeles',
  );

  return calendarData;
}
