import { describe, expect, it } from 'vitest';
import { generateICalFromMenu } from './ical-generator';
import type { DailyMenus } from './types';

describe('generateICalFromMenu', () => {
  it('should generate valid iCal format', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          'Lunch Entree': ['Chicken Corndog', 'Yogurt Combo'],
          Vegetables: ['Red/Orange Veggies'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    expect(result).toContain('BEGIN:VCALENDAR');
    expect(result).toContain('END:VCALENDAR');
    expect(result).toContain('BEGIN:VEVENT');
    expect(result).toContain('END:VEVENT');
  });

  it('should include menu items in event description', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          'Lunch Entree': ['Chicken Corndog', 'Yogurt Combo'],
          Vegetables: ['Red/Orange Veggies'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    expect(result).toContain('Chicken Corndog');
    expect(result).toContain('Yogurt Combo');
    expect(result).toContain('Red/Orange Veggies');
  });

  it('should set correct event title with day of week', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          'Lunch Entree': ['Chicken Corndog'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    expect(result).toContain('SUMMARY:School Lunch Menu - Wednesday');
  });

  it('should skip days with no menu items', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          'Lunch Entree': ['Chicken Corndog'],
        },
      },
      '2025-10-24': {
        date: '2025-10-24',
        dayOfWeek: 'Friday',
        categories: {},
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    // Should only have one event
    const eventCount = (result.match(/BEGIN:VEVENT/g) || []).length;
    expect(eventCount).toBe(1);
    expect(result).toContain('School Lunch Menu - Wednesday');
    expect(result).not.toContain('School Lunch Menu - Friday');
  });

  it('should create all-day events', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          'Lunch Entree': ['Chicken Corndog'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    expect(result).toContain('DTSTART;VALUE=DATE:20251001');
    expect(result).not.toContain('DTEND');
  });

  it('should include proper calendar metadata', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          'Lunch Entree': ['Chicken Corndog'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    expect(result).toContain('STATUS:CONFIRMED');
    expect(result).toContain('CATEGORIES:School,Lunch Menu');
    expect(result).toContain('CLASS:PUBLIC');
    expect(result).toContain('TRANSP:TRANSPARENT');
  });

  it('should handle multiple days', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          'Lunch Entree': ['Chicken Corndog'],
        },
      },
      '2025-10-02': {
        date: '2025-10-02',
        dayOfWeek: 'Thursday',
        categories: {
          'Lunch Entree': ['Pizza'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    const eventCount = (result.match(/BEGIN:VEVENT/g) || []).length;
    expect(eventCount).toBe(2);
    expect(result).toContain('Chicken Corndog');
    expect(result).toContain('Pizza');
  });

  it('should format category sections properly', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          'Lunch Entree': ['Item 1', 'Item 2'],
          Vegetables: ['Veggie 1'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    expect(result).toContain('Lunch Entree:');
    expect(result).toContain('Vegetables:');
  });

  it('should place entree categories first in description', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          Sides: ['Milk', 'Apple'],
          Vegetables: ['Carrots', 'Broccoli'],
          'Lunch Entree': ['Pizza', 'Burger'],
          Fruit: ['Orange'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    // Extract the description section
    const descriptionMatch = result.match(/DESCRIPTION:(.*?)(?=\r?\n[A-Z]+:|$)/s);
    expect(descriptionMatch).toBeTruthy();

    if (descriptionMatch) {
      const description = descriptionMatch[1];

      // Find positions of each category
      const entreePos = description.indexOf('Lunch Entree:');
      const sidesPos = description.indexOf('Sides:');
      const veggiesPos = description.indexOf('Vegetables:');
      const fruitPos = description.indexOf('Fruit:');

      // Entree should come before all other categories
      expect(entreePos).toBeGreaterThan(-1);
      expect(entreePos).toBeLessThan(sidesPos);
      expect(entreePos).toBeLessThan(veggiesPos);
      expect(entreePos).toBeLessThan(fruitPos);
    }
  });

  it('should handle multiple entree categories and place them first', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          Sides: ['Milk'],
          'Breakfast Entree': ['Pancakes'],
          Vegetables: ['Carrots'],
          'Lunch Entree': ['Pizza'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    const descriptionMatch = result.match(/DESCRIPTION:(.*?)(?=\r?\n[A-Z]+:|$)/s);
    expect(descriptionMatch).toBeTruthy();

    if (descriptionMatch) {
      const description = descriptionMatch[1];

      const lunchEntreePos = description.indexOf('Lunch Entree:');
      const breakfastEntreePos = description.indexOf('Breakfast Entree:');
      const sidesPos = description.indexOf('Sides:');
      const veggiesPos = description.indexOf('Vegetables:');

      // Both entree categories should come before non-entree categories
      expect(lunchEntreePos).toBeLessThan(sidesPos);
      expect(lunchEntreePos).toBeLessThan(veggiesPos);
      expect(breakfastEntreePos).toBeLessThan(sidesPos);
      expect(breakfastEntreePos).toBeLessThan(veggiesPos);
    }
  });

  it('should sort case-insensitively for entree categories', () => {
    const mockMenus: DailyMenus = {
      '2025-10-01': {
        date: '2025-10-01',
        dayOfWeek: 'Wednesday',
        categories: {
          Sides: ['Milk'],
          'LUNCH ENTREE': ['Pizza'],
          Vegetables: ['Carrots'],
        },
      },
    };

    const result = generateICalFromMenu(mockMenus, 2025, 10);

    const descriptionMatch = result.match(/DESCRIPTION:(.*?)(?=\r?\n[A-Z]+:|$)/s);
    expect(descriptionMatch).toBeTruthy();

    if (descriptionMatch) {
      const description = descriptionMatch[1];

      const entreePos = description.indexOf('LUNCH ENTREE:');
      const sidesPos = description.indexOf('Sides:');

      // Entree should come first even with different casing
      expect(entreePos).toBeLessThan(sidesPos);
    }
  });
});
