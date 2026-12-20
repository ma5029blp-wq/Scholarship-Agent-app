import {
  Bookmark,
  BookmarkCheck,
  CalendarPlus,
  ExternalLink,
  Mail,
  MapPin,
  Table2,
  X,
} from 'lucide-react';
import { formatDisplayDate, safeExternalHref } from '../services/navigatorApi';
import type { Scholarship } from '../types/scholarship';

interface ScholarshipDetailModalProps {
  scholarship: Scholarship | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (s: Scholarship) => void;
  onAddDeadline: (s: Scholarship) => void;
  onEmailReminder: (s: Scholarship) => void;
  onAddToSheet: (s: Scholarship) => void;
}

export function ScholarshipDetailModal({
  scholarship,
  isSaved,
  onClose,
  onToggleSave,
  onAddDeadline,
  onEmailReminder,
  onAddToSheet,
}: ScholarshipDetailModalProps) {
  if (!scholarship) return null;
  const safeUrl = safeExternalHref(scholarship.officialUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={scholarship.title}
        className="animate-nav-fade relative w-full max-w-2xl max-h-[88vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 flex flex-wrap gap-2">
              <span>{scholarship.fundingType}</span>
              <span aria-hidden="true">·</span>
              <span>{scholarship.studyLevel.join(', ')}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Deadline {formatDisplayDate(scholarship.deadline)}</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-slate-900 mt-1">
              {scholarship.title}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">{scholarship.provider}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scholarship details"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto sn-scroll px-6 py-5 space-y-5 text-sm">
          <p className="text-slate-700 leading-relaxed">{scholarship.summary}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <div className="text-xs text-slate-500">Award amount</div>
              <div className="font-medium text-slate-900 mt-1">{scholarship.awardAmount}</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <div className="text-xs text-slate-500 inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                Location
              </div>
              <div className="font-medium text-slate-900 mt-1">{scholarship.location}</div>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 mb-2">
              Eligibility highlights
            </h3>
            <ul className="space-y-1.5 list-disc pl-5 marker:text-teal-600 text-slate-700 text-[13.5px]">
              {scholarship.eligibilityHighlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 mb-2">
              Required documents
            </h3>
            <ul className="space-y-1.5 list-disc pl-5 marker:text-slate-400 text-slate-700 text-[13.5px]">
              {scholarship.requiredDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>

          <div className="text-xs text-slate-500">
            Fields of study: <span className="text-slate-700">{scholarship.fields.join(', ')}</span>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(scholarship)}
              className={`h-9 px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                isSaved
                  ? 'bg-teal-50 border-teal-300 text-teal-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-teal-300'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              <span>{isSaved ? 'Saved' : 'Save scholarship'}</span>
            </button>

            <button
              type="button"
              onClick={() => onAddDeadline(scholarship)}
              className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:border-teal-300 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
            >
              <CalendarPlus className="w-4 h-4 text-teal-600" />
              <span>Add deadline</span>
            </button>

            <button
              type="button"
              onClick={() => onEmailReminder(scholarship)}
              className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:border-teal-300 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
            >
              <Mail className="w-4 h-4 text-teal-600" />
              <span>Email reminder</span>
            </button>

            <button
              type="button"
              onClick={() => onAddToSheet(scholarship)}
              className="h-9 px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Table2 className="w-4 h-4" />
              <span>Add to tracker</span>
            </button>
          </div>

          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3 rounded-xl text-xs font-medium text-teal-700 hover:bg-teal-50 inline-flex items-center gap-1"
            >
              <span>Official portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
