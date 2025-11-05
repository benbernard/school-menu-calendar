'use client';

import { useState, useEffect } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, isSameDay } from 'date-fns';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import type { DailyMenus } from '@/src/types';

const locales = {
  'en-US': require('date-fns/locale/en-US'),
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const COLOR_THEMES = {
  blue: { name: 'Sky Blue', main: '#90caf9', selected: '#64b5f6' },
  green: { name: 'Mint Green', main: '#a5d6a7', selected: '#81c784' },
  purple: { name: 'Lavender', main: '#ce93d8', selected: '#ba68c8' },
  orange: { name: 'Peach', main: '#ffcc80', selected: '#ffb74d' },
  pink: { name: 'Rose', main: '#f48fb1', selected: '#ec407a' },
  teal: { name: 'Aqua', main: '#80deea', selected: '#4dd0e1' },
};

// Module-level flag to track if we've auto-opened today's menu
// Persists across component remounts but resets on page reload
let hasAutoOpenedToday = false;

interface CalendarEvent {
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  resource: {
    categories: Record<string, string[]>;
    note?: string;
    dayOfWeek: string;
    hasNoData?: boolean;
  };
}

interface CalendarViewProps {
  menuData: DailyMenus | null;
  year?: number;
  month?: number;
}

export default function CalendarView({ menuData, year, month }: CalendarViewProps) {
  const [selectedTheme, setSelectedTheme] = useState<keyof typeof COLOR_THEMES>('purple');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  if (!menuData) {
    return (
      <div className="calendar-placeholder">
        <p>Select a school and menu options above to view the calendar.</p>
      </div>
    );
  }

  const theme = COLOR_THEMES[selectedTheme];

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
  };

  const closeModal = () => {
    setSelectedEvent(null);
  };

  // Convert menuData to calendar events
  const events: CalendarEvent[] = Object.entries(menuData).map(([dateStr, dayMenu]) => {
    // Parse date in local timezone to avoid timezone shifts
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    // Check if this is a day off or has no menu data but should
    const hasNoData = !dayMenu.categories || Object.keys(dayMenu.categories).length === 0;
    const title = dayMenu.note || (hasNoData ? 'No School / Holiday' : 'Menu');

    return {
      title,
      start: date,
      end: date,
      allDay: true,
      resource: {
        categories: dayMenu.categories,
        note: dayMenu.note,
        dayOfWeek: dayMenu.dayOfWeek,
        hasNoData,
      },
    };
  });

  // Determine the default date to show (use provided year/month or current date)
  let defaultDate = new Date();
  if (year && month) {
    defaultDate = new Date(year, month - 1, 1);
  }

  // Auto-open today's menu on page load (only once per page load)
  useEffect(() => {
    if (!hasAutoOpenedToday && events.length > 0) {
      const today = new Date();
      const todayEvent = events.find(event => isSameDay(event.start, today));
      if (todayEvent) {
        setSelectedEvent(todayEvent);
        hasAutoOpenedToday = true;
      }
    }
  }, [events]);

  // Custom event component to display menu details
  const EventComponent = ({ event }: { event: CalendarEvent }) => {
    const { categories, note, hasNoData } = event.resource;

    // Show note if it exists (from API, like "No School")
    if (note) {
      return (
        <div className="menu-event note">
          <strong>{note}</strong>
        </div>
      );
    }

    // Show placeholder for days with no data
    if (hasNoData || !categories || Object.keys(categories).length === 0) {
      return (
        <div className="menu-event no-data">
          <span>🏫 No School / Holiday?</span>
        </div>
      );
    }

    return (
      <div className="menu-event">
        {Object.entries(categories).map(([category, items]) => (
          <div key={category} className="menu-category">
            <strong>{category}:</strong>
            <ul>
              {items.slice(0, 3).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
              {items.length > 3 && <li>... +{items.length - 3} more</li>}
            </ul>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="calendar-container">
      <style jsx global>{`
        .calendar-container {
          margin: 2rem 0;
        }

        .calendar-wrapper {
          height: 600px;
        }

        .rbc-calendar {
          font-family: inherit;
        }

        .rbc-today {
          background-color: #bbdefb;
        }

        .rbc-event {
          background-color: ${theme.main};
          border-radius: 4px;
          padding: 4px;
        }

        .rbc-event.rbc-selected {
          background-color: ${theme.selected};
        }

        .menu-event {
          font-size: 0.75rem;
          color: white;
          overflow: hidden;
        }

        .menu-event.note {
          font-style: italic;
        }

        .menu-event.no-data {
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          opacity: 0.8;
        }

        .menu-event.no-data span {
          font-size: 0.8rem;
        }

        /* Style the event background for no-data days */
        .rbc-event:has(.no-data) {
          background-color: #9e9e9e;
        }

        .rbc-event:has(.no-data).rbc-selected {
          background-color: #757575;
        }

        .menu-category {
          margin-bottom: 0.25rem;
        }

        .menu-category strong {
          display: block;
          margin-bottom: 0.125rem;
        }

        .menu-category ul {
          list-style: none;
          padding-left: 0;
          margin: 0;
        }

        .menu-category li {
          margin-bottom: 0.125rem;
        }

        .calendar-placeholder {
          padding: 2rem;
          text-align: center;
          background-color: #f5f5f5;
          border-radius: 8px;
          color: #666;
        }

        .rbc-month-view {
          border: 1px solid #ddd;
          border-radius: 8px;
          overflow: hidden;
        }

        .rbc-header {
          padding: 0.75rem;
          font-weight: 600;
          background-color: #f5f5f5;
        }

        .rbc-date-cell {
          padding: 0.5rem;
        }

        .rbc-off-range-bg {
          background-color: #fafafa;
        }

        /* Modal styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal-content {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          max-width: 600px;
          max-height: 80vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        }

        .modal-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: none;
          border: none;
          font-size: 2rem;
          cursor: pointer;
          color: #666;
          line-height: 1;
          padding: 0;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s;
        }

        .modal-close:hover {
          background-color: #f5f5f5;
          color: #333;
        }

        .modal-content h2 {
          margin: 0 0 1.5rem 0;
          font-size: 1.5rem;
          color: #333;
          padding-right: 2rem;
        }

        .modal-note {
          font-size: 1.1rem;
          color: #666;
          font-style: italic;
          text-align: center;
          padding: 2rem;
        }

        .modal-menu {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .modal-category {
          border-left: 3px solid ${theme.main};
          padding-left: 1rem;
        }

        .modal-category h3 {
          margin: 0 0 0.75rem 0;
          font-size: 1.1rem;
          color: #333;
        }

        .modal-category ul {
          list-style: disc;
          padding-left: 1.5rem;
          margin: 0;
        }

        .modal-category li {
          margin-bottom: 0.5rem;
          color: #555;
          line-height: 1.5;
        }
      `}</style>

      <div className="calendar-wrapper">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          defaultDate={defaultDate}
          defaultView="month"
          views={['month']}
          toolbar={false}
          onSelectEvent={handleSelectEvent}
          components={{
            event: EventComponent,
          }}
          style={{ height: '100%' }}
        />
      </div>

      {selectedEvent && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>
              ×
            </button>
            <h2>
              {format(selectedEvent.start, 'EEEE, MMMM d, yyyy')}
            </h2>

            {selectedEvent.resource.note ? (
              <div className="modal-note">
                <p>{selectedEvent.resource.note}</p>
              </div>
            ) : selectedEvent.resource.hasNoData ? (
              <div className="modal-note">
                <p>🏫 No School / Holiday?</p>
              </div>
            ) : (
              <div className="modal-menu">
                {Object.entries(selectedEvent.resource.categories).map(([category, items]) => (
                  <div key={category} className="modal-category">
                    <h3>{category}</h3>
                    <ul>
                      {items.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
