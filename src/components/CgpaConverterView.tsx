import { useState } from 'react';
import { ArrowRight, Info, MessageSquare } from 'lucide-react';
import { convertCgpaLocally } from '../services/navigatorApi';

interface CgpaConverterViewProps {
  defaultCgpa: string;
  defaultScale: string;
  isChatLive: boolean;
  onAskAgent: (prompt: string) => void;
}

const SCALE_OPTIONS = [
  { value: '4.0', label: '4.0 GPA Scale (US / Canada)' },
  { value: '4.3', label: '4.3 GPA Scale (Select universities)' },
  { value: '5.0', label: '5.0 Scale (Select systems)' },
  { value: '10.0', label: '10.0 CGPA Scale (India / Europe alt)' },
  { value: '100', label: '100% Percentage Scale' },
];

export function CgpaConverterView({
  defaultCgpa,
  defaultScale,
  isChatLive,
  onAskAgent,
}: CgpaConverterViewProps) {
  const [cgpa, setCgpa] = useState(defaultCgpa || '3.6');
  const [fromScale, setFromScale] = useState(defaultScale || '4.0');
  const [toScale, setToScale] = useState('5.0');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    converted: number;
    percentage: number;
    formula: string;
    explanation: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    const val = Number(cgpa);
    const src = Number(fromScale);
    const dst = Number(toScale);

    if (!cgpa.trim() || !Number.isFinite(val)) {
      setError('Please enter a numeric CGPA or percentage score.');
      return;
    }
    if (val < 0 || val > src) {
      setError(`Your score must be between 0 and ${src} for the selected grading scale.`);
      return;
    }
    if (src === dst) {
      setError('Choose a different target grading scale to compare.');
      return;
    }

    setResult(convertCgpaLocally(val, src, dst));
  };

  return (
    <div className="flex-1 overflow-y-auto sn-scroll">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            CGPA Converter
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Estimate how your current grade compares across common international scales (local demo calculator).
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
        >
          <div>
            <label
              htmlFor="cgpa-input"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Your current CGPA or percentage
            </label>
            <input
              id="cgpa-input"
              type="number"
              step="0.01"
              value={cgpa}
              onChange={(e) => setCgpa(e.target.value)}
              placeholder="3.60"
              className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-base tabular-nums text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-end">
            <div className="sm:col-span-5">
              <label
                htmlFor="from-scale"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Current grading scale
              </label>
              <select
                id="from-scale"
                value={fromScale}
                onChange={(e) => setFromScale(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white"
              >
                {SCALE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden sm:flex sm:col-span-1 h-11 items-center justify-center text-slate-400">
              <ArrowRight className="w-5 h-5" />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="to-scale"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Target grading scale
              </label>
              <select
                id="to-scale"
                value={toScale}
                onChange={(e) => setToScale(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white"
              >
                {SCALE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
            >
              Calculate equivalent
            </button>

            <button
              type="button"
              onClick={() =>
                onAskAgent(
                  `Convert my CGPA of ${cgpa} on a ${fromScale} scale to a ${toScale} scale and explain eligibility impact.`
                )
              }
              className="h-11 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium inline-flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-teal-600" />
              <span>{isChatLive ? 'Ask n8n Agent' : 'Preview in Chat'}</span>
            </button>
          </div>
        </form>

        {result && (
          <div className="animate-nav-fade rounded-2xl border border-teal-200 bg-teal-50/60 p-6 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-teal-700">
                  Estimated equivalent on {toScale === '100' ? '100%' : `${toScale} scale`}
                </div>
                <div className="font-display text-4xl font-bold text-slate-900 tabular-nums mt-1">
                  {result.converted}
                  <span className="text-lg font-medium text-slate-500 ml-1">
                    / {toScale}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">Relative standing</div>
                <div className="text-xl font-semibold text-teal-800 tabular-nums">
                  {result.percentage}%
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white border border-teal-200/80 px-3.5 py-2.5 font-mono text-xs text-slate-700">
              {result.formula}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{result.explanation}</p>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-start gap-3">
          <Info className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed space-y-1">
            <div className="font-semibold text-slate-900">
              Equivalencies vary by institution
            </div>
            <p>
              No single mathematical formula is universally official for converting grades
              between countries or universities. Admissions offices often apply their own
              institutional scales, credit-hour weighting, or third-party credential evaluations
              (such as WES or uni-assist). Always treat this result as a planning estimate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
