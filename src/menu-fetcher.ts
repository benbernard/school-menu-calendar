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
    const url = `https://www.myschoolmenus.com/api/organizations/${this.orgId}/menus/${this.menuId}/year/${year}/month/${month}/date_overwrites`;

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

  private httpsGet(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      https
        .get(
          url,
          {
            headers: {
              accept: 'application/json',
            },
          },
          (res) => {
            let data = '';

            res.on('data', (chunk) => {
              data += chunk;
            });

            res.on('end', () => {
              resolve(data);
            });
          },
        )
        .on('error', (err) => {
          reject(err);
        });
    });
  }

  private parseMenuData(data: string): DailyMenus {
    const response: MenuApiResponse = JSON.parse(data);
    const days = response.data;
    const dailyMenus: DailyMenus = {};

    if (!days || !Array.isArray(days)) {
      return dailyMenus;
    }

    days.forEach((dayData) => {
      const date = dayData.day;
      const setting: MenuSetting = JSON.parse(dayData.setting);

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
