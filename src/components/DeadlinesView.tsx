import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  Plus,
  Trash2,
} from 'lucide-react';
import { formatDisplayDate } from '../services/navigatorApi';
import type { DeadlineItem } from '../types/scholarship';

interface DeadlinesViewProps {
  deadlines: DeadlineItem[];
  defaultEmail: string;
  isChatLive: boolean;
  onRequestCreateDeadline: (input: {
    title: string;
    date: string;
    time: string;
    notes: string;
    sendEmail: boolean;
    reminderEmail: string;
  }) => void;
  onDeleteDeadline: (id: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DeadlinesView({
  deadlines,
  defaultEmail,
  isChatLive,
  onRequestCreateDeadline,
  onDeleteDeadline,
}: DeadlinesViewProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2027-01-20');
  const [time, setTime] = useState('17:00');
  const [notes, setNotes] = useState('');
  const [sendEmail, setSendEmail] = useState(false);
  const [reminderEmail, setReminderEmail] = useState(defaultEmail);
  const [formError, setFormError] = useState<string | null>(null);

  // Start calendar on Jan 2027 (where sample deadlines live)
  const [monthCursor, setMonthCursor] = useState(() => new Date(2027, 0, 1));

  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const monthLabel = monthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= totalDays; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [year, month]);

  const sortedDeadlines = useMemo(
    () => [...deadlines].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)),
    [deadlines]
  );

  const deadlinesByDate = useMemo(() => {
    const map = new Map<string, DeadlineItem[]>();
    for (const item of deadlines) {
      const existing = map.get(item.date) ?? [];
      existing.push(item);
      map.set(item.date, existing);
    }
    return map;
  }, [deadlines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim()) {
      setFormError('Enter a deadline title.');
      return;
    }
    if (!date || !time) {
      setFormError('Choose both a date and a time.');
      return;
    }
    if (sendEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reminderEmail.trim())) {
      setFormError('Enter a valid email address for the optional reminder.');
      return;
    }

    onRequestCreateDeadline({
      title: title.trim(),
      date,
      time,
      notes: notes.trim(),
      sendEmail,
      reminderEmail: reminderEmail.trim(),
    });
    setTitle('');
    setNotes('');
  };

  return (
    <div className="flex-1 overflow-y-auto sn-scroll">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-semibold text-slate-900">Deadlines</h1>
            <p className="text-sm text-slate-600 mt-1">
              Track scholarship due dates, review the monthly calendar, and schedule reminders.
            </p>
          </div>
          <div className="text-xs text-slate-500">
            {isChatLive
              ? 'Calendar & Gmail routed through Chat Agent'
              : 'Demo Mode · Saved locally only'}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Calendar + Upcoming List */}
          <div className="lg:col-span-8 space-y-6">
            {/* Monthly Calendar Grid */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                  <CalendarIcon className="w-4 h-4 text-teal-600" />
                  <span>{monthLabel}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => setMonthCursor(new Date(year, month - 1, 1))}
                    className="h-8 w-8 rounded-lg hover:bg-slate-100 text-slate-600 inline-flex items-center justify-center"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => setMonthCursor(new Date(year, month + 1, 1))}
                    className="h-8 w-8 rounded-lg hover:bg-slate-100 text-slate-600 inline-flex items-center justify-center"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50 text-[11px] font-medium text-slate-500">
                {WEEKDAYS.map((wd) => (
                  <div key={wd} className="py-2 text-center">
                    {wd}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                {calendarCells.map((cell, idx) => {
                  const items = cell.iso ? deadlinesByDate.get(cell.iso) ?? [] : [];
                  return (
                    <div
                      key={idx}
                      className={`min-h-[76px] p-1.5 ${
                        cell.day ? 'bg-white' : 'bg-slate-50/70'
                      }`}
                    >
                      {cell.day && (
                        <>
                          <button
                            type="button"
                            onClick={() => cell.iso && setDate(cell.iso)}
                            className={`w-6 h-6 rounded-md text-xs tabular-nums font-medium inline-flex items-center justify-center transition-colors ${
                              cell.iso === date
                                ? 'bg-teal-600 text-white'
                                : 'text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {cell.day}
                          </button>
                          <div className="mt-1 space-y-1">
                            {items.slice(0, 2).map((d) => (
                              <div
                                key={d.id}
                                title={`${d.title} (${d.time})`}
                                className="px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200 text-[10px] font-medium text-teal-800 truncate"
                              >
                                {d.title}
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming List */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Upcoming deadlines
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {sortedDeadlines.length} total
                </span>
              </div>

              {sortedDeadlines.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No deadlines added yet. Create your first reminder using the form.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {sortedDeadlines.map((item) => (
                    <li
                      key={item.id}
                      className="px-5 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900">
                          {item.title}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 tabular-nums">
                          <span>{formatDisplayDate(item.date)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {item.time}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.mode === 'live' ? 'Requested via Agent' : 'Demo mode'}</span>
                          {item.emailReminderQueued && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-teal-700">
                                <Mail className="w-3 h-3" />
                                Reminder queued
                              </span>
                            </>
                          )}
                        </div>
                        {item.notes && (
                          <p className="text-xs text-slate-600 mt-1.5">{item.notes}</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteDeadline(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Create Reminder Form */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" />
              <span>Create deadline reminder</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="dl-title"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Title
                </label>
                <input
                  id="dl-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Fulbright Essay Review"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="dl-date"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Date
                  </label>
                  <input
                    id="dl-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs tabular-nums focus:outline-none focus:border-teal-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="dl-time"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Time
                  </label>
                  <input
                    id="dl-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs tabular-nums focus:outline-none focus:border-teal-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="dl-notes"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Notes (optional)
                </label>
                <textarea
                  id="dl-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Checklist or portal link notes..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-teal-500 focus:bg-white resize-none"
                />
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="mt-0.5 accent-teal-600 rounded"
                />
                <span className="text-xs text-slate-700">
                  Also send a Gmail reminder when confirming this deadline
                </span>
              </label>

              {sendEmail && (
                <div>
                  <label
                    htmlFor="dl-email"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Recipient email
                  </label>
                  <input
                    id="dl-email"
                    type="email"
                    value={reminderEmail}
                    onChange={(e) => setReminderEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
                  />
                </div>
              )}

              {formError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
              >
                Review &amp; add deadline
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
