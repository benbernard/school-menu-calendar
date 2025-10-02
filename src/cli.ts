#!/usr/bin/env node

import { MenuFetcher } from './menu-fetcher';

async function main() {
  const now = new Date();
  const year = parseInt(process.argv[2], 10) || now.getFullYear();
  const month = parseInt(process.argv[3], 10) || now.getMonth() + 1;

  const fetcher = new MenuFetcher();

  try {
    const menus = await fetcher.fetchMenu(year, month);
    console.log(JSON.stringify(menus, null, 2));
  } catch (err) {
    if (err instanceof Error) {
      console.error('Error fetching menu:', err.message);
    } else {
      console.error('Error fetching menu:', err);
    }
    process.exit(1);
  }
}

main();
