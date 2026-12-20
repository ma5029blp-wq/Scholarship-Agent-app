import {
  Bookmark,
  BookmarkCheck,
  CalendarPlus,
  ExternalLink,
  Mail,
  MapPin,
  Table2,
} from 'lucide-react';
import { daysUntil, formatDisplayDate, safeExternalHref } from '../services/navigatorApi';
import type { Scholarship } from '../types/scholarship';

interface ScholarshipCardProps {
  scholarship: Scholarship;
  isSaved: boolean;
  onToggleSave: (scholarship: Scholarship) => void;
  onViewDetails: (scholarship: Scholarship) => void;
  onAddDeadline: (scholarship: Scholarship) => void;
  onEmailReminder?: (scholarship: Scholarship) => void;
  onAddToSheet: (scholarship: Scholarship) => void;
  compact?: boolean;
}

export function ScholarshipCard({
  scholarship,
  isSaved,
  onToggleSave,
  onViewDetails,
  onAddDeadline,
  onEmailReminder,
  onAddToSheet,
  compact = false,
}: ScholarshipCardProps) {
  const days = daysUntil(scholarship.deadline);
  const urgencyText =
    days < 0 ? 'Closed' : days <= 30 ? `${days}d left` : formatDisplayDate(scholarship.deadline);
  const safeUrl = safeExternalHref(scholarship.officialUrl);

  return (
    <article
      className={`rounded-2xl border border-slate-200 bg-white flex flex-col justify-between transition-all hover:border-teal-400/70 hover:shadow-sm ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span>{scholarship.fundingType}</span>
              <span aria-hidden="true">·</span>
              <span>{scholarship.studyLevel.join(', ')}</span>
            </div>
            <h3
              className={`font-display font-semibold text-slate-900 mt-1 leading-snug ${
                compact ? 'text-[15px]' : 'text-[17px]'
              }`}
            >
              {scholarship.title}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{scholarship.provider}</p>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(scholarship)}
            aria-label={isSaved ? 'Remove from saved scholarships' : 'Save scholarship'}
            className={`h-9 w-9 rounded-xl border inline-flex items-center justify-center shrink-0 transition-colors ${
              isSaved
                ? 'bg-teal-50 border-teal-300 text-teal-700'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-teal-700 hover:border-teal-300'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>
        </div>

        {/* Key metrics */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Award</span>
            <span className="text-slate-900 font-medium text-right">
              {scholarship.awardAmount}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Location
            </span>
            <span className="text-slate-700 text-right">{scholarship.country}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Deadline</span>
            <span
              className={`tabular-nums font-medium ${
                days >= 0 && days <= 30 ? 'text-amber-700' : 'text-slate-800'
              }`}
            >
              {formatDisplayDate(scholarship.deadline)}
              {days >= 0 && days <= 30 && ` (${urgencyText})`}
            </span>
          </div>
        </div>

        {/* Eligibility highlights */}
        {!compact && (
          <ul className="mt-3 space-y-1 text-xs text-slate-600 list-disc pl-4 marker:text-teal-500">
            {scholarship.eligibilityHighlights.slice(0, 2).map((item) => (
              <li key={item} className="leading-snug">
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Action buttons */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onViewDetails(scholarship)}
          className="h-8 px-3 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          View details
        </button>

        <button
          type="button"
          onClick={() => onAddDeadline(scholarship)}
          className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-teal-300 text-xs font-medium text-slate-700 inline-flex items-center gap-1 transition-colors whitespace-nowrap"
        >
          <CalendarPlus className="w-3.5 h-3.5 text-teal-600" />
          <span>Add deadline</span>
        </button>

        {onEmailReminder && (
          <button
            type="button"
            onClick={() => onEmailReminder(scholarship)}
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-teal-300 text-xs font-medium text-slate-700 inline-flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5 text-teal-600" />
            <span>Email reminder</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onAddToSheet(scholarship)}
          className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-teal-300 text-xs font-medium text-slate-700 inline-flex items-center gap-1 transition-colors whitespace-nowrap"
        >
          <Table2 className="w-3.5 h-3.5 text-teal-600" />
          <span>Add to tracker</span>
        </button>

        {safeUrl && compact && (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-2 rounded-lg text-xs font-medium text-teal-700 hover:bg-teal-50 inline-flex items-center gap-1 whitespace-nowrap ml-auto"
          >
            <span>Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </article>
  );
}
