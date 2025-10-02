'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [menuData, setMenuData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [copied, setCopied] = useState(false);
  const [includeSurrounding, setIncludeSurrounding] = useState(true);

  useEffect(() => {
    fetchMenu();
  }, [year, month, includeSurrounding]);

  const fetchMenu = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `/api/menu?year=${year}&month=${month}&includeSurrounding=${includeSurrounding}`;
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

    // If it's the current month, don't include year/month params
    const baseUrl = `${window.location.origin}/api/calendar`;
    const url = (year === currentYear && month === currentMonth)
      ? baseUrl
      : `${baseUrl}?year=${year}&month=${month}`;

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
