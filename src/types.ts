export interface DayMenu {
  date: string;
  dayOfWeek: string;
  categories: Record<string, string[]>;
  note?: string;
}

export interface DailyMenus {
  [date: string]: DayMenu;
}

export interface MenuApiResponse {
  data: DayData[];
}

export interface DayData {
  id: number;
  day: string;
  meal_id: number;
  setting: string;
  setting_original: string;
  overwritten: boolean;
}

export interface MenuSetting {
  current_display: MenuItem[];
  available_recipes: number[];
  hidden_items: MenuItem[];
  days_off: string[];
}

export interface MenuItem {
  item: string | number;
  weight: number;
  name: string;
  type: 'category' | 'recipe' | 'text';
}

export interface FetchOptions {
  orgId?: number;
  siteId?: number;
  menuId?: number;
  menuIds?: number[];
  year?: number;
  month?: number;
}

export interface MenuInfo {
  id: number;
  name: string;
  custom_name?: string;
  public_name?: string;
}
