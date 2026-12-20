import { Bookmark, MessageSquare, Search } from 'lucide-react';
import type { NavView, Scholarship } from '../types/scholarship';
import { ScholarshipCard } from './ScholarshipCard';

interface SavedScholarshipsViewProps {
  savedScholarships: Scholarship[];
  onToggleSave: (s: Scholarship) => void;
  onViewDetails: (s: Scholarship) => void;
  onAddDeadline: (s: Scholarship) => void;
  onEmailReminder: (s: Scholarship) => void;
  onAddToSheet: (s: Scholarship) => void;
  onNavigate: (view: NavView) => void;
}

export function SavedScholarshipsView({
  savedScholarships,
  onToggleSave,
  onViewDetails,
  onAddDeadline,
  onEmailReminder,
  onAddToSheet,
  onNavigate,
}: SavedScholarshipsViewProps) {
  return (
    <div className="flex-1 overflow-y-auto sn-scroll">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Saved Scholarships
          </h1>
          <p className="text-sm text-slate-600 mt-1 tabular-nums">
            {savedScholarships.length} bookmarked opportunit{savedScholarships.length === 1 ? 'y' : 'ies'} ready to review or schedule.
          </p>
        </div>

        {savedScholarships.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Bookmark className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Your shortlist is empty
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Bookmark scholarships while exploring search results or chatting with the AI
              assistant to compare them and plan deadlines here.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('search')}
                className="h-9 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Find Scholarships</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('chat')}
                className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                <span>Ask Chat Assistant</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedScholarships.map((sch) => (
              <ScholarshipCard
                key={sch.id}
                scholarship={sch}
                isSaved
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
