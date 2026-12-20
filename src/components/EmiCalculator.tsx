import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { calculateEmi, formatCurrency } from '../lib/utils.ts';

interface EmiCalculatorProps {
  initialPrice?: number;
  compact?: boolean;
}

const TENURE_OPTIONS = [12, 24, 36, 48, 60, 72, 84];

export function EmiCalculator({ initialPrice = 68900, compact = false }: EmiCalculatorProps) {
  const [price, setPrice] = useState(initialPrice);
  const [downPercent, setDownPercent] = useState(20);
  const [tenure, setTenure] = useState(60);
  const [rate, setRate] = useState(6.49);

  const downPayment = Math.round((price * downPercent) / 100);
  const breakdown = useMemo(
    () => calculateEmi(price, downPayment, rate, tenure),
    [price, downPayment, rate, tenure],
  );

  const principalShare =
    breakdown.totalPayable > 0
      ? Math.round((breakdown.principal / breakdown.totalPayable) * 100)
      : 100;

  return (
    <div
      className={
        compact
          ? 'rounded-xl border border-white/[0.08] bg-[#121218] p-6'
          : 'grid grid-cols-1 gap-8 rounded-2xl border border-white/[0.08] bg-[#121218]/90 p-6 md:p-8 lg:grid-cols-[1.25fr_0.9fr]'
      }
    >
      <div className="space-y-6">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="emi-price" className="text-sm font-medium text-[#E5E5EA]">
              Vehicle Price
            </label>
            <span className="font-display text-lg font-semibold tabular-nums text-white">
              {formatCurrency(price)}
            </span>
          </div>
          <input
            id="emi-price"
            type="range"
            min={20000}
            max={150000}
            step={500}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="av-slider mt-3"
          />
          <div className="mt-1.5 flex justify-between text-xs tabular-nums text-[#9A9AA6]">
            <span>$20,000</span>
            <span>$150,000</span>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="emi-down" className="text-sm font-medium text-[#E5E5EA]">
              Down Payment ({downPercent}%)
            </label>
            <span className="font-display text-lg font-semibold tabular-nums text-white">
              {formatCurrency(downPayment)}
            </span>
          </div>
          <input
            id="emi-down"
            type="range"
            min={0}
            max={60}
            step={5}
            value={downPercent}
            onChange={(e) => setDownPercent(Number(e.target.value))}
            className="av-slider mt-3"
          />
          <div className="mt-1.5 flex justify-between text-xs tabular-nums text-[#9A9AA6]">
            <span>0%</span>
            <span>60%</span>
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium text-[#E5E5EA]">Loan Tenure (Months)</span>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {TENURE_OPTIONS.map((months) => (
              <button
                key={months}
                type="button"
                onClick={() => setTenure(months)}
                className={`rounded-lg px-3 py-2 text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  tenure === months
                    ? 'bg-[#E11D2E] text-white'
                    : 'bg-white/[0.05] text-[#C9C9D1] hover:bg-white/[0.1] hover:text-white'
                }`}
              >
                {months} mo
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="emi-rate" className="text-sm font-medium text-[#E5E5EA]">
              Interest Rate (APR)
            </label>
            <span className="font-display text-lg font-semibold tabular-nums text-white">
              {rate.toFixed(2)}%
            </span>
          </div>
          <input
            id="emi-rate"
            type="range"
            min={2.5}
            max={14}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="av-slider mt-3"
          />
          <div className="mt-1.5 flex justify-between text-xs tabular-nums text-[#9A9AA6]">
            <span>2.5%</span>
            <span>14.0%</span>
          </div>
        </div>
      </div>

      <div
        className={
          compact
            ? 'mt-6 border-t border-white/[0.08] pt-6'
            : 'flex flex-col justify-between rounded-xl border border-white/[0.06] bg-[#0B0B0F] p-6 md:p-7'
        }
      >
        <div>
          <p className="text-xs font-medium text-[#9A9AA6]">Estimated Monthly Installment</p>
          <p className="mt-2 font-display text-4xl font-semibold tracking-tight tabular-nums text-white md:text-5xl">
            {formatCurrency(breakdown.monthlyEmi)}
            <span className="ml-1 text-base font-normal text-[#9A9AA6]">/mo</span>
          </p>

          <div className="mt-6">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full bg-[#F5F5F7] transition-all duration-300"
                style={{ width: `${principalShare}%` }}
              />
              <div
                className="h-full bg-[#E11D2E] transition-all duration-300"
                style={{ width: `${100 - principalShare}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#9A9AA6]">
              <span>Principal ({principalShare}%)</span>
              <span>Interest ({100 - principalShare}%)</span>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-white/[0.08] pt-5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[#9A9AA6]">Loan Principal</dt>
              <dd className="font-medium tabular-nums text-white">
                {formatCurrency(breakdown.principal)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#9A9AA6]">Total Interest</dt>
              <dd className="font-medium tabular-nums text-white">
                {formatCurrency(breakdown.totalInterest)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
              <dt className="font-medium text-[#E5E5EA]">Total Loan Payable</dt>
              <dd className="font-display text-base font-semibold tabular-nums text-white">
                {formatCurrency(breakdown.totalPayable)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6">
          <Link
            to="/test-drive"
            className="flex w-full items-center justify-center rounded-lg bg-[#E11D2E] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#C81827] whitespace-nowrap"
          >
            Reserve Vehicle & Apply
          </Link>
          <p className="mt-3 text-center text-xs text-[#9A9AA6]">
            Figures are indicative estimates excluding local taxes and registration.
          </p>
        </div>
      </div>
    </div>
  );
}
