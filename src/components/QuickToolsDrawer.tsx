import { useState } from 'react';
import { Calculator, SlidersHorizontal, X } from 'lucide-react';
import { convertCgpaLocally, evaluateMathExpression } from '../services/navigatorApi';

interface QuickToolsDrawerProps {
  open: boolean;
  onClose: () => void;
  defaultCgpa: string;
  defaultScale: string;
  onAskAgent?: (prompt: string) => void;
  isChatLive: boolean;
}

const SCALES = ['4.0', '4.3', '5.0', '10.0', '100'];

export function QuickToolsDrawer({
  open,
  onClose,
  defaultCgpa,
  defaultScale,
  onAskAgent,
  isChatLive,
}: QuickToolsDrawerProps) {
  const [tab, setTab] = useState<'calc' | 'cgpa'>('calc');
  const [expr, setExpr] = useState('(18000 - 11500) / 12');
  const [calcResult, setCalcResult] = useState<number | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);

  const [cgpa, setCgpa] = useState(defaultCgpa || '3.6');
  const [fromScale, setFromScale] = useState(defaultScale || '4.0');
  const [toScale, setToScale] = useState('5.0');
  const [cgpaResult, setCgpaResult] = useState<{
    converted: number;
    percentage: number;
    formula: string;
  } | null>(null);
  const [cgpaError, setCgpaError] = useState<string | null>(null);

  if (!open) return null;

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setCalcError(null);
    setCalcResult(null);
    const value = evaluateMathExpression(expr);
    if (value === null) {
      setCalcError('Enter a valid arithmetic expression (e.g. (18000 - 11500) / 12).');
      return;
    }
    setCalcResult(value);
  };

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    setCgpaError(null);
    setCgpaResult(null);
    const val = Number(cgpa);
    const src = Number(fromScale);
    const dst = Number(toScale);
    if (!Number.isFinite(val) || val < 0 || val > src) {
      setCgpaError(`Enter a value between 0 and ${src}.`);
      return;
    }
    if (src === dst) {
      setCgpaError('Select a different target scale.');
      return;
    }
    setCgpaResult(convertCgpaLocally(val, src, dst));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/50"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick tools"
        className="relative w-full max-w-sm h-full bg-white border-l border-slate-200 shadow-2xl flex flex-col"
      >
        <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h2 className="font-display text-base font-semibold text-slate-900">Quick tools</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick tools"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setTab('calc')}
              className={`h-9 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                tab === 'calc' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-teal-600" />
              <span>Calculator</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('cgpa')}
              className={`h-9 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                tab === 'cgpa' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600" />
              <span>CGPA Converter</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto sn-scroll p-5">
          {tab === 'calc' ? (
            <form onSubmit={handleCalculate} className="space-y-4">
              <div className="text-xs text-slate-500">
                Runs locally in Demo Mode for instant checks.
              </div>

              <div>
                <label
                  htmlFor="qt-calc-input"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Cost, stipend, or funding expression
                </label>
                <input
                  id="qt-calc-input"
                  type="text"
                  value={expr}
                  onChange={(e) => setExpr(e.target.value)}
                  placeholder="(24000 - 15000) / 12"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['(24000 - 15000) / 12', '934 * 24', '45000 * 0.25'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setExpr(sample)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 text-[11px] font-mono text-slate-600 hover:text-teal-700"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!expr.trim()}
                className="w-full h-10 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold"
              >
                Calculate
              </button>

              {calcError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                  {calcError}
                </div>
              )}

              {calcResult !== null && (
                <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 space-y-2">
                  <div className="text-xs text-teal-700">Local calculation result</div>
                  <div className="text-3xl font-bold text-slate-900 tabular-nums font-display">
                    {calcResult.toLocaleString('en-US')}
                  </div>
                  {isChatLive && onAskAgent && (
                    <button
                      type="button"
                      onClick={() => {
                        onAskAgent(`Use your calculator tool to evaluate: ${expr}`);
                        onClose();
                      }}
                      className="text-xs font-medium text-teal-800 underline underline-offset-2"
                    >
                      Verify via Chat Agent MCP tool
                    </button>
                  )}
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleConvert} className="space-y-4">
              <div className="text-xs text-slate-500">
                Quick proportional estimate (varies by institution).
              </div>

              <div>
                <label
                  htmlFor="qt-cgpa-val"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Your CGPA / score
                </label>
                <input
                  id="qt-cgpa-val"
                  type="number"
                  step="0.01"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm tabular-nums text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="qt-from-scale"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    From scale
                  </label>
                  <select
                    id="qt-from-scale"
                    value={fromScale}
                    onChange={(e) => setFromScale(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900"
                  >
                    {SCALES.map((s) => (
                      <option key={s} value={s}>
                        {s === '100' ? '100%' : `${s} scale`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="qt-to-scale"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    To scale
                  </label>
                  <select
                    id="qt-to-scale"
                    value={toScale}
                    onChange={(e) => setToScale(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900"
                  >
                    {SCALES.map((s) => (
                      <option key={s} value={s}>
                        {s === '100' ? '100%' : `${s} scale`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
              >
                Convert CGPA
              </button>

              {cgpaError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                  {cgpaError}
                </div>
              )}

              {cgpaResult && (
                <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 space-y-1.5">
                  <div className="text-xs text-teal-700">Estimated equivalent</div>
                  <div className="text-2xl font-bold text-slate-900 tabular-nums font-display">
                    {cgpaResult.converted} / {toScale}
                  </div>
                  <div className="text-xs font-mono text-slate-600">{cgpaResult.formula}</div>
                  {isChatLive && onAskAgent && (
                    <button
                      type="button"
                      onClick={() => {
                        onAskAgent(`Convert my CGPA of ${cgpa} on a ${fromScale} scale to a ${toScale} scale.`);
                        onClose();
                      }}
                      className="text-xs font-medium text-teal-800 underline underline-offset-2 pt-1 block"
                    >
                      Ask Chat Agent to verify
                    </button>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
