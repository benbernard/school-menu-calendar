'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

const DEFAULT_ORG_ID = 213;
const DEFAULT_SITE_ID = 1593;
const DEFAULT_MENU_ID = 114620;

interface Site {
  id: number;
  name: string;
}

interface Menu {
  id: number;
  name: string;
  custom_name?: string;
  public_name?: string;
}

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [menuData, setMenuData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Read initial values from URL params
  const [year, setYear] = useState<number>(
    parseInt(searchParams.get('year') || '', 10) || new Date().getFullYear()
  );
  const [month, setMonth] = useState<number>(
    parseInt(searchParams.get('month') || '', 10) || new Date().getMonth() + 1
  );
  const [orgId] = useState<number>(
    parseInt(searchParams.get('orgId') || '', 10) || DEFAULT_ORG_ID
  );
  const [siteId, setSiteId] = useState<number>(
    parseInt(searchParams.get('siteId') || '', 10) || DEFAULT_SITE_ID
  );
  const [menuId, setMenuId] = useState<number>(
    parseInt(searchParams.get('menuId') || '', 10) || DEFAULT_MENU_ID
  );
  const [copied, setCopied] = useState(false);
  const [includeSurrounding, setIncludeSurrounding] = useState(true);

  const [sites, setSites] = useState<Site[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [loadingMenus, setLoadingMenus] = useState(true);

  // Update URL when parameters change
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('year', year.toString());
    params.set('month', month.toString());
    params.set('orgId', orgId.toString());
    params.set('siteId', siteId.toString());
    params.set('menuId', menuId.toString());
    router.replace(`?${params.toString()}`, { scroll: false });
  }, [year, month, orgId, siteId, menuId, router]);

  // Fetch sites on mount
  useEffect(() => {
    fetchSites();
  }, [orgId]);

  // Fetch menus when site changes
  useEffect(() => {
    fetchMenus();
  }, [orgId, siteId]);

  // Fetch menu data when parameters change
  useEffect(() => {
    fetchMenu();
  }, [year, month, includeSurrounding, orgId, siteId, menuId]);

  const fetchSites = async () => {
    setLoadingSites(true);
    try {
      const response = await fetch(`/api/sites?orgId=${orgId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch sites');
      }
      const data = await response.json();
      setSites(data.data || []);
    } catch (err) {
      console.error('Error fetching sites:', err);
    } finally {
      setLoadingSites(false);
    }
  };

  const fetchMenus = async () => {
    setLoadingMenus(true);
    try {
      const response = await fetch(`/api/menus?orgId=${orgId}&siteId=${siteId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch menus');
      }
      const data = await response.json();
      const menusList = data.data || [];
      setMenus(menusList);

      // Auto-select lunch menu if current menuId is not in the list
      if (menusList.length > 0) {
        const currentMenuExists = menusList.some((m: Menu) => m.id === menuId);
        if (!currentMenuExists) {
          const lunchMenu = menusList.find((m: Menu) =>
            (m.name || m.custom_name || m.public_name || '').toLowerCase().includes('lunch')
          );
          setMenuId(lunchMenu ? lunchMenu.id : menusList[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching menus:', err);
    } finally {
      setLoadingMenus(false);
    }
  };

  const fetchMenu = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `/api/menu?year=${year}&month=${month}&includeSurrounding=${includeSurrounding}&orgId=${orgId}&siteId=${siteId}&menuId=${menuId}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch menu');
      }
      const data = await response.json();
      setMenuData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyCalendarUrl = async () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    const params = new URLSearchParams();
    params.set('orgId', orgId.toString());
    params.set('siteId', siteId.toString());
    params.set('menuId', menuId.toString());

    // Only add year/month if not current
    if (year !== currentYear || month !== currentMonth) {
      params.set('year', year.toString());
      params.set('month', month.toString());
    }

    const url = `${window.location.origin}/api/calendar?${params.toString()}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem' }}>School Menu Calendar</h1>

      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <label>
            School:
            <select
              value={siteId}
              onChange={(e) => setSiteId(parseInt(e.target.value, 10))}
              disabled={loadingSites}
              style={{ marginLeft: '0.5rem', padding: '0.5rem', fontSize: '1rem', minWidth: '200px' }}
            >
              {loadingSites ? (
                <option>Loading...</option>
              ) : (
                sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))
              )}
            </select>
          </label>
          <label>
            Menu:
            <select
              value={menuId}
              onChange={(e) => setMenuId(parseInt(e.target.value, 10))}
              disabled={loadingMenus}
              style={{ marginLeft: '0.5rem', padding: '0.5rem', fontSize: '1rem', minWidth: '200px' }}
            >
              {loadingMenus ? (
                <option>Loading...</option>
              ) : (
                menus.map((menu) => (
                  <option key={menu.id} value={menu.id}>
                    {menu.name || menu.custom_name || menu.public_name}
                  </option>
                ))
              )}
            </select>
          </label>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <label>
            Year:
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value, 10))}
              style={{ marginLeft: '0.5rem', padding: '0.5rem', fontSize: '1rem' }}
            />
          </label>
          <label>
            Month:
            <input
              type="number"
              min="1"
              max="12"
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value, 10))}
              style={{ marginLeft: '0.5rem', padding: '0.5rem', fontSize: '1rem' }}
            />
          </label>
          <button
            onClick={fetchMenu}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '1rem',
              cursor: 'pointer',
              backgroundColor: '#0070f3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
            }}
          >
            Refresh
          </button>
          <button
            onClick={copyCalendarUrl}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '1rem',
              cursor: 'pointer',
              backgroundColor: copied ? '#10b981' : '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
            }}
          >
            {copied ? '✓ Copied!' : '📅 Copy ICS URL'}
          </button>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox"
            checked={includeSurrounding}
            onChange={(e) => setIncludeSurrounding(e.target.checked)}
            style={{ width: '1rem', height: '1rem', cursor: 'pointer' }}
          />
          Include surrounding months
        </label>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {!loading && !error && menuData && (
        <div>
          <h2>JSON Response:</h2>
          <pre
            style={{
              backgroundColor: '#f5f5f5',
              padding: '1rem',
              borderRadius: '4px',
              overflow: 'auto',
              fontSize: '0.875rem',
            }}
          >
            {JSON.stringify(menuData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
