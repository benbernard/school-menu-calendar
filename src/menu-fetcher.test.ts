import { describe, expect, it } from 'vitest';
import { MenuFetcher } from './menu-fetcher';

describe('MenuFetcher', () => {
  describe('parseMenuData', () => {
    it('should parse menu data correctly', async () => {
      const mockResponse = {
        data: [
          {
            id: 1,
            day: '2025-10-01',
            meal_id: 123,
            setting: JSON.stringify({
              current_display: [
                { item: 'Lunch Entree', weight: 0, name: 'Lunch Entree', type: 'category' },
                { item: 59092, weight: 1, name: 'Chicken Corndog', type: 'recipe' },
                { item: 59173, weight: 2, name: 'Yogurt Combo', type: 'recipe' },
                { item: 'Vegetables', weight: 3, name: 'Vegetables', type: 'category' },
                { item: 59071, weight: 4, name: 'Red/Orange Veggies', type: 'recipe' },
              ],
              available_recipes: [59092, 59173, 59071],
              hidden_items: [],
              days_off: [],
            }),
            setting_original: '',
            overwritten: false,
          },
        ],
      };

      const fetcher = new MenuFetcher();
      // @ts-expect-error - accessing private method for testing
      const result = fetcher.parseMenuData(JSON.stringify(mockResponse));

      expect(result['2025-10-01']).toBeDefined();
      expect(result['2025-10-01'].date).toBe('2025-10-01');
      expect(result['2025-10-01'].dayOfWeek).toBe('Wednesday');
      expect(result['2025-10-01'].categories['Lunch Entree']).toEqual([
        'Chicken Corndog',
        'Yogurt Combo',
      ]);
      expect(result['2025-10-01'].categories.Vegetables).toEqual(['Red/Orange Veggies']);
    });

    it('should handle special days with notes', async () => {
      const mockResponse = {
        data: [
          {
            id: 1,
            day: '2025-10-24',
            meal_id: 123,
            setting: JSON.stringify({
              current_display: [],
              available_recipes: [],
              hidden_items: [],
              days_off: ['Non Student Day'],
            }),
            setting_original: '',
            overwritten: false,
          },
        ],
      };

      const fetcher = new MenuFetcher();
      // @ts-expect-error - accessing private method for testing
      const result = fetcher.parseMenuData(JSON.stringify(mockResponse));

      expect(result['2025-10-24']).toBeDefined();
      expect(result['2025-10-24'].note).toBe('Non Student Day');
    });

    it('should handle empty categories', async () => {
      const mockResponse = {
        data: [
          {
            id: 1,
            day: '2025-10-01',
            meal_id: 123,
            setting: JSON.stringify({
              current_display: [
                { item: 'Lunch Entree', weight: 0, name: 'Lunch Entree', type: 'category' },
              ],
              available_recipes: [],
              hidden_items: [],
              days_off: [],
            }),
            setting_original: '',
            overwritten: false,
          },
        ],
      };

      const fetcher = new MenuFetcher();
      // @ts-expect-error - accessing private method for testing
      const result = fetcher.parseMenuData(JSON.stringify(mockResponse));

      expect(result['2025-10-01'].categories['Lunch Entree']).toEqual([]);
    });
  });

  describe('constructor', () => {
    it('should use default values when no options provided', () => {
      const fetcher = new MenuFetcher();
      // @ts-expect-error - accessing private property for testing
      expect(fetcher.orgId).toBe(213);
      // @ts-expect-error - accessing private property for testing
      expect(fetcher.siteId).toBe(1593);
      // @ts-expect-error - accessing private property for testing
      expect(fetcher.menuIds).toEqual([114620]);
    });

    it('should use provided options', () => {
      const fetcher = new MenuFetcher({
        orgId: 999,
        siteId: 888,
        menuId: 777,
      });
      // @ts-expect-error - accessing private property for testing
      expect(fetcher.orgId).toBe(999);
      // @ts-expect-error - accessing private property for testing
      expect(fetcher.siteId).toBe(888);
      // @ts-expect-error - accessing private property for testing
      expect(fetcher.menuIds).toEqual([777]);
    });
  });
});
