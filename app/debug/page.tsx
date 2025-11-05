'use client';

import { useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import type { DailyMenus } from '@/src/types';
import Link from 'next/link';

function DebugContent() {
  const searchParams = useSearchParams();
  const [menuData, setMenuData] = useState<DailyMenus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const siteId = searchParams.get('siteId');
      const menuIds = searchParams.get('menuIds');
      const year = searchParams.get('year');
      const month = searchParams.get('month');
      const includeSurrounding = searchParams.get('includeSurrounding');

      if (!siteId || !menuIds || !year || !month) {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const url = new URL('/api/menu', window.location.origin);
        url.searchParams.set('siteId', siteId);
        url.searchParams.set('menuIds', menuIds);
        url.searchParams.set('year', year);
        url.searchParams.set('month', month);
        if (includeSurrounding === 'true') {
          url.searchParams.set('includeSurrounding', 'true');
        }

        const response = await fetch(url.toString());
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setMenuData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams]);

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1rem' }}>
        <Link href="/" style={{ color: '#1976d2', textDecoration: 'none' }}>
          ← Back to Calendar
        </Link>
      </div>

      <h1>Debug - Raw JSON Response</h1>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {!loading && !error && !menuData && (
        <p style={{ color: '#666' }}>
          No data loaded. Please select options on the main page and the data will appear here.
        </p>
      )}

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

export default function DebugPage() {
  return (
    <Suspense fallback={<div style={{ padding: '2rem' }}>Loading...</div>}>
      <DebugContent />
    </Suspense>
  );
}
