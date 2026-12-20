import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import type { ToolExecutionStep } from '../types/mcp';
import { ToolIcon, getToolColorClasses } from './ToolIcon';

interface ToolExecutionAccordionProps {
  steps: ToolExecutionStep[];
  onInspectStep: (step: ToolExecutionStep) => void;
}

export function ToolExecutionAccordion({ steps, onInspectStep }: ToolExecutionAccordionProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    // Auto-expand any error steps so auth/API issues are immediately clear
    const defaults = new Set<string>();
    for (const s of steps) {
      if (s.status === 'auth_error' || s.status === 'error') {
        defaults.add(s.id);
      }
    }
    return defaults;
  });

  if (!steps.length) return null;

  const toggle = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="mb-3 space-y-1.5">
      {steps.map((step) => {
        const isExpanded = expandedIds.has(step.id);
        const colors = getToolColorClasses(step.toolId);
        const isError = step.status === 'auth_error' || step.status === 'error';
        const isPending = step.status === 'pending';

        const statusLabel =
          step.status === 'auth_error'
            ? 'Auth Error'
            : step.status === 'error'
            ? 'Error'
            : isPending
            ? 'Pending'
            : 'Success';

        return (
          <div
            key={step.id}
            className={`rounded-lg border transition-colors overflow-hidden ${
              isError
                ? 'bg-rose-500/[0.06] border-rose-500/25'
                : isPending
                ? 'bg-amber-500/[0.05] border-amber-500/25'
                : 'bg-[#0F1318] border-white/[0.08]'
            }`}
          >
            <button
              type="button"
              onClick={() => toggle(step.id)}
              aria-expanded={isExpanded}
              className="w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                {isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                )}
                <ToolIcon toolId={step.toolId} className={`w-3.5 h-3.5 shrink-0 ${colors.icon}`} />
                <span className="text-xs font-medium text-slate-200 truncate">
                  {step.toolName}
                </span>
                <span className="hidden sm:inline font-mono text-[11px] text-slate-500 truncate">
                  {step.operationTag}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {!isPending && (
                  <span className="font-mono-tabular text-[11px] text-slate-500">
                    {step.latencyMs}ms
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap ${
                    isError
                      ? 'text-rose-400'
                      : isPending
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {isError ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{statusLabel}</span>
                </span>
              </div>
            </button>

            {isExpanded && (
              <div className="px-3 pb-3 pt-2 border-t border-white/[0.06] space-y-2.5 bg-[#0B0D10]/70">
                <div>
                  <div className="text-[11px] font-medium text-slate-400 mb-1">
                    Arguments
                  </div>
                  <pre className="p-2 rounded-md bg-[#0B0D10] border border-white/[0.06] font-mono text-[11px] text-sky-200/90 overflow-x-auto studio-scroll">
                    {JSON.stringify(step.args, null, 2)}
                  </pre>
                </div>

                {step.errorMessage && (
                  <div className="rounded-md bg-rose-500/10 border border-rose-500/25 px-2.5 py-2 text-xs text-rose-200">
                    <span className="font-medium">
                      {step.httpStatus ? `HTTP ${step.httpStatus}: ` : ''}
                    </span>
                    {step.errorMessage}
                  </div>
                )}

                {step.response && (
                  <div>
                    <div className="text-[11px] font-medium text-slate-400 mb-1">
                      Response preview
                    </div>
                    <pre className="p-2 rounded-md bg-[#0B0D10] border border-white/[0.06] font-mono text-[11px] text-emerald-200/90 overflow-x-auto max-h-40 studio-scroll">
                      {JSON.stringify(step.response, null, 2)}
                    </pre>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onInspectStep(step)}
                    className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                  >
                    <span>Inspect in drawer</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
