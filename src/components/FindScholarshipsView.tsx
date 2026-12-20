import { useEffect, useState } from 'react';
import { AlertCircle, RotateCcw, Search, X } from 'lucide-react';
import {
  FILTER_COUNTRIES,
  FILTER_DEADLINES,
  FILTER_ELIGIBILITY,
  FILTER_FIELDS,
  FILTER_FUNDING,
  FILTER_LEVELS,
} from '../data/scholarships';
import { filterLocalScholarships } from '../services/navigatorApi';
import type { Scholarship, SearchFilters } from '../types/scholarship';
import { ScholarshipCard } from './ScholarshipCard';

interface FindScholarshipsViewProps {
  savedIds: Set<string>;
  onToggleSave: (s: Scholarship) => void;
  onViewDetails: (s: Scholarship) => void;
  onAddDeadline: (s: Scholarship) => void;
  onEmailReminder: (s: Scholarship) => void;
  onAddToSheet: (s: Scholarship) => void;
  isChatLive: boolean;
  onAskAgent: (prompt: string) => void;
}

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  country: 'All',
  level: 'All',
  field: 'All',
  fundingType: 'All',
  deadlineWindow: 'all',
  eligibility: 'All',
};

export function FindScholarshipsView({
  savedIds,
  onToggleSave,
  onViewDetails,
  onAddDeadline,
  onEmailReminder,
  onAddToSheet,
  isChatLive,
  onAskAgent,
}: FindScholarshipsViewProps) {
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [results, setResults] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runSearch = (activeFilters: SearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      setResults(filterLocalScholarships(activeFilters));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to filter sample scholarships right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      runSearch(filters);
    }, 120);
    return () => clearTimeout(timer);
  }, [filters]);

  const hasActiveFilter =
    filters.query.trim() !== '' ||
    filters.country !== 'All' ||
    filters.level !== 'All' ||
    filters.field !== 'All' ||
    filters.fundingType !== 'All' ||
    filters.deadlineWindow !== 'all' ||
    filters.eligibility !== 'All';

  const handleAskAgentSearch = () => {
    const parts: string[] = [];
    if (filters.query.trim()) parts.push(`matching "${filters.query.trim()}"`);
    if (filters.country !== 'All') parts.push(`in ${filters.country}`);
    if (filters.level !== 'All') parts.push(`for ${filters.level} study`);
    if (filters.field !== 'All') parts.push(`in ${filters.field}`);
    if (filters.fundingType !== 'All') parts.push(`with ${filters.fundingType.toLowerCase()} funding`);
    if (filters.eligibility !== 'All') parts.push(`for ${filters.eligibility.toLowerCase()} applicants`);
    const summary = parts.length > 0 ? parts.join(', ') : 'currently open for international students';
    onAskAgent(`Search for live scholarships ${summary} and summarize eligibility and deadlines.`);
  };

  return (
    <div className="flex-1 overflow-y-auto sn-scroll">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold text-slate-900">
              Find Scholarships
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Filter sample scholarships locally, or ask the Scholarship Agent for live web search results.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              Sample catalog · {isChatLive ? 'Live search via Chat Agent' : 'Demo Mode'}
            </span>
            <button
              type="button"
              onClick={handleAskAgentSearch}
              className="h-8 px-3 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-xs font-medium text-teal-800 whitespace-nowrap transition-colors"
            >
              {isChatLive ? 'Search via Chat Agent' : 'Ask in Chat (Demo)'}
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Search scholarship title, provider, country, or keyword..."
              aria-label="Search scholarships"
              className="w-full h-11 pl-10 pr-9 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:bg-white"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, query: '' }))}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 mb-1">Country</span>
              <select
                value={filters.country}
                onChange={(e) => setFilters((f) => ({ ...f, country: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-teal-500"
              >
                {FILTER_COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 mb-1">
                Study level
              </span>
              <select
                value={filters.level}
                onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-teal-500"
              >
                {FILTER_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 mb-1">
                Field of study
              </span>
              <select
                value={filters.field}
                onChange={(e) => setFilters((f) => ({ ...f, field: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-teal-500"
              >
                {FILTER_FIELDS.map((field) => (
                  <option key={field} value={field}>
                    {field}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 mb-1">
                Funding type
              </span>
              <select
                value={filters.fundingType}
                onChange={(e) => setFilters((f) => ({ ...f, fundingType: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-teal-500"
              >
                {FILTER_FUNDING.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 mb-1">Deadline</span>
              <select
                value={filters.deadlineWindow}
                onChange={(e) => setFilters((f) => ({ ...f, deadlineWindow: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-teal-500"
              >
                {FILTER_DEADLINES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-slate-500 mb-1">
                Eligibility
              </span>
              <select
                value={filters.eligibility}
                onChange={(e) => setFilters((f) => ({ ...f, eligibility: e.target.value }))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-teal-500"
              >
                {FILTER_ELIGIBILITY.map((el) => (
                  <option key={el} value={el}>
                    {el}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span className="tabular-nums">
              {loading ? 'Filtering…' : `${results.length} scholarship${results.length === 1 ? '' : 's'} found (sample catalog)`}
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="text-teal-700 hover:text-teal-900 font-medium inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-rose-800">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Unable to load scholarships</div>
                <p className="text-xs mt-0.5">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void runSearch(filters)}
              className="h-8 px-3 rounded-lg bg-white border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-100 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 animate-pulse"
              >
                <div className="h-3 w-1/3 bg-slate-200 rounded" />
                <div className="h-5 w-4/5 bg-slate-200 rounded" />
                <div className="h-3 w-1/2 bg-slate-100 rounded" />
                <div className="pt-4 space-y-2">
                  <div className="h-3 w-full bg-slate-100 rounded" />
                  <div className="h-3 w-3/4 bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && !error && results.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Search className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              No scholarships match these filters
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Try broadening your country, study level, or deadline range to discover more options.
            </p>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="mt-4 h-9 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
            >
              Reset all filters
            </button>
          </div>
        )}

        {/* Results Grid */}
        {!loading && !error && results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((sch) => (
              <ScholarshipCard
                key={sch.id}
                scholarship={sch}
                isSaved={savedIds.has(sch.id)}
                onToggleSave={onToggleSave}
                onViewDetails={onViewDetails}
                onAddDeadline={onAddDeadline}
                onEmailReminder={onEmailReminder}
                onAddToSheet={onAddToSheet}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
