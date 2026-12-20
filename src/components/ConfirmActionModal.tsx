import { useState } from 'react';
import { Calendar, Mail, Table2, X, Loader2 } from 'lucide-react';
import type { ConfirmationRequest } from '../types/scholarship';

interface ConfirmActionModalProps {
  request: ConfirmationRequest | null;
  onCancel: () => void;
}

export function ConfirmActionModal({ request, onCancel }: ConfirmActionModalProps) {
  const [submitting, setSubmitting] = useState(false);

  if (!request) return null;

  const Icon =
    request.kind === 'calendar' ? Calendar : request.kind === 'email' ? Mail : Table2;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await request.onConfirm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        onClick={() => !submitting && onCancel()}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={request.title}
        className="animate-nav-fade relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {request.title}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                {request.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3">
          <dl className="rounded-xl bg-slate-50 border border-slate-200/80 divide-y divide-slate-200/70">
            {request.details.map((row) => (
              <div
                key={row.label}
                className="px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs"
              >
                <dt className="text-slate-500 shrink-0">{row.label}</dt>
                <dd className="text-slate-900 font-medium text-right break-words">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          {!request.isLive && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 leading-relaxed">
              <strong>Demo Mode:</strong> The live n8n Chat Trigger (
              <code className="font-mono text-[11px]">N8N_CHAT_WEBHOOK_URL</code>) is not configured
              yet. Confirming will preview this action locally without sending an external email,
              calendar invite, or spreadsheet row.
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleConfirm()}
            className="h-9 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{request.confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
