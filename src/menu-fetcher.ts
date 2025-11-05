import https from 'node:https';
import type { DailyMenus, DayMenu, FetchOptions, MenuApiResponse, MenuSetting } from './types';

const DEFAULT_ORG_ID = 213;
const DEFAULT_SITE_ID = 1593;
const DEFAULT_MENU_ID = 114620;

export class MenuFetcher {
  private orgId: number;
  private siteId: number;
  private menuId: number;

  constructor(options: FetchOptions = {}) {
    this.orgId = options.orgId ?? DEFAULT_ORG_ID;
    this.siteId = options.siteId ?? DEFAULT_SITE_ID;
    this.menuId = options.menuId ?? DEFAULT_MENU_ID;
  }

  async fetchMenu(year: number, month: number): Promise<DailyMenus> {
    const url = `https://menus.healthepro.com/api/organizations/${this.orgId}/menus/${this.menuId}/year/${year}/month/${month}/date_overwrites`;

    const data = await this.httpsGet(url);
    return this.parseMenuData(data);
  }

  async fetchMenuWithSurroundingMonths(year: number, month: number): Promise<DailyMenus> {
    // Calculate previous month
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;

    // Calculate next month
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;

    // Fetch all three months in parallel
    const [prevData, currentData, nextData] = await Promise.all([
      this.fetchMenu(prevYear, prevMonth),
      this.fetchMenu(year, month),
      this.fetchMenu(nextYear, nextMonth),
    ]);

    // Merge all data
    return {
      ...prevData,
      ...currentData,
      ...nextData,
    };
  }

  private httpsGet(url: string, redirectCount = 0): Promise<string> {
    const MAX_REDIRECTS = 5;

    return new Promise((resolve, reject) => {
      if (redirectCount >= MAX_REDIRECTS) {
        reject(new Error('Too many redirects'));
        return;
      }

      https
        .get(
          url,
          {
            headers: {
              accept: 'application/json',
            },
          },
          (res) => {
            // Handle redirects
            if (
              res.statusCode === 301 ||
              res.statusCode === 302 ||
              res.statusCode === 307 ||
              res.statusCode === 308
            ) {
              const location = res.headers.location;
              if (!location) {
                console.error('[MenuFetcher] Redirect error - no location header');
                console.error('[MenuFetcher] URL:', url);
                console.error('[MenuFetcher] Status:', res.statusCode);
                console.error('[MenuFetcher] Headers:', res.headers);
                reject(new Error(`Redirect status ${res.statusCode} but no location header`));
                return;
              }
              resolve(this.httpsGet(location, redirectCount + 1));
              return;
            }

            // Check for non-200 status codes
            if (res.statusCode !== 200) {
              console.error('[MenuFetcher] Non-200 status code');
              console.error('[MenuFetcher] URL:', url);
              console.error('[MenuFetcher] Status:', res.statusCode);
              console.error('[MenuFetcher] Headers:', res.headers);
            }

            let data = '';

            res.on('data', (chunk) => {
              data += chunk;
            });

            res.on('end', () => {
              // Only log if response is empty or looks suspicious
              if (data.length === 0) {
                console.error('[MenuFetcher] Empty response received');
                console.error('[MenuFetcher] URL:', url);
                console.error('[MenuFetcher] Status:', res.statusCode);
                console.error('[MenuFetcher] Headers:', res.headers);
              }
              resolve(data);
            });
          },
        )
        .on('error', (err) => {
          console.error('[MenuFetcher] HTTPS request error:', err);
          console.error('[MenuFetcher] URL:', url);
          reject(err);
        });
    });
  }

  private parseMenuData(data: string): DailyMenus {
    let response: MenuApiResponse;
    try {
      response = JSON.parse(data);
    } catch (error) {
      console.error('[MenuFetcher] Failed to parse JSON:', error);
      console.error('[MenuFetcher] Raw data length:', data.length);
      console.error('[MenuFetcher] First 500 chars:', data.substring(0, 500));
      throw error;
    }

    const days = response.data;
    const dailyMenus: DailyMenus = {};

    if (!days || !Array.isArray(days)) {
      console.warn('[MenuFetcher] No valid days array found in response');
      console.warn('[MenuFetcher] Response keys:', Object.keys(response));
      console.warn(
        '[MenuFetcher] Response structure:',
        JSON.stringify(response, null, 2).substring(0, 500),
      );
      return dailyMenus;
    }

    days.forEach((dayData) => {
      const date = dayData.day;

      let setting: MenuSetting;
      try {
        setting = JSON.parse(dayData.setting);
      } catch (error) {
        console.error(`[MenuFetcher] Failed to parse setting for date ${date}:`, error);
        console.error(`[MenuFetcher] Setting string:`, dayData.setting);
        throw error;
      }

      const dateObj = new Date(`${date}T00:00:00`);
      const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

      const dayMenu: DayMenu = {
        date: date,
        dayOfWeek: dayOfWeek,
        categories: {},
      };

      let currentCategory: string | null = null;

      setting.current_display.forEach((item) => {
        if (item.type === 'category') {
          currentCategory = item.name;
          dayMenu.categories[currentCategory] = [];
        } else if (item.type === 'recipe' && currentCategory) {
          dayMenu.categories[currentCategory].push(item.name);
        }
      });

      if (setting.days_off && setting.days_off.length > 0) {
        dayMenu.note = setting.days_off.join(', ');
      }

      dailyMenus[date] = dayMenu;
    });

    return dailyMenus;
  }
}
