import React, { useState } from 'react';
import { Utensils, Shirt, Users, Calendar, Info, ArrowRight } from 'lucide-react';

const PRESET_COUNTS = [5, 10, 25, 50];

export default function ImpactCalculator({ onPledgeClick }) {
  const [mode, setMode] = useState('meals'); // 'meals' | 'blankets'
  const [stepIndex, setStepIndex] = useState(1); // default -> 10

  const count = PRESET_COUNTS[stepIndex];

  const reachDetails =
    mode === 'meals'
      ? {
          unitLabel: 'Meal Kits',
          icon: Utensils,
          peopleSupported: count,
          familiesLabel: Math.max(1, Math.round(count / 4)),
          drivesLabel: Math.max(1, Math.ceil(count / 25)),
          summary: `Supporting ${count} nutritious meal kits can help feed roughly ${count} individuals (approx. ${Math.max(1, Math.round(count / 4))} families) during a planned outreach drive.`,
          pledgeType: 'Donate Food',
          buttonLabel: `Pledge ${count} Meal Kits`,
        }
      : {
          unitLabel: 'Warmth Blankets',
          icon: Shirt,
          peopleSupported: count,
          familiesLabel: Math.max(1, Math.round(count / 3)),
          drivesLabel: Math.max(1, Math.ceil(count / 20)),
          summary: `Contributing ${count} warm blankets or winter kits can bring seasonal protection to roughly ${count} individuals (approx. ${Math.max(1, Math.round(count / 3))} households).`,
          pledgeType: 'Donate Clothes',
          buttonLabel: `Pledge ${count} Warmth Kits`,
        };

  const ActiveIcon = reachDetails.icon;

  return (
    <div className="mt-10 rounded-[32px] bg-[#FFF8F0] border border-[#EADBCB] p-6 sm:p-8 lg:p-10 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#EADBCB]">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D9784A]">
            Interactive Planning Tool
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#54232F]">
            Illustrative Impact Calculator
          </h3>
          <p className="text-xs sm:text-sm text-[#292525]/75">
            Explore how small pledges scale into community comfort during Share &amp; Care drives.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex p-1.5 rounded-full bg-[#EADBCB]/45 border border-[#EADBCB] self-start">
          <button
            type="button"
            onClick={() => setMode('meals')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${
              mode === 'meals'
                ? 'bg-[#54232F] text-[#FFF8F0] shadow-sm'
                : 'text-[#54232F] hover:bg-[#FFF8F0]/60'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            Meal Kits
          </button>
          <button
            type="button"
            onClick={() => setMode('blankets')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${
              mode === 'blankets'
                ? 'bg-[#54232F] text-[#FFF8F0] shadow-sm'
                : 'text-[#54232F] hover:bg-[#FFF8F0]/60'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            Blankets
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
        {/* Slider Column */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex items-baseline justify-between">
            <label
              htmlFor="impact-slider"
              className="text-sm font-semibold text-[#54232F]"
            >
              Choose target quantity:
            </label>
            <span className="font-serif text-3xl font-bold text-[#D9784A]">
              {count} <span className="text-base text-[#54232F]">{reachDetails.unitLabel}</span>
            </span>
          </div>

          <input
            id="impact-slider"
            type="range"
            min={0}
            max={PRESET_COUNTS.length - 1}
            step={1}
            value={stepIndex}
            onChange={(e) => setStepIndex(Number(e.target.value))}
            className="w-full h-2.5 bg-[#EADBCB] rounded-full appearance-none cursor-pointer accent-[#54232F]"
            aria-valuetext={`${count} ${reachDetails.unitLabel}`}
          />

          <div className="grid grid-cols-4 gap-2">
            {PRESET_COUNTS.map((val, idx) => (
              <button
                key={val}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`py-2 rounded-full text-xs font-bold transition-all border ${
                  idx === stepIndex
                    ? 'bg-[#54232F] text-[#FFF8F0] border-[#54232F]'
                    : 'bg-[#EADBCB]/35 text-[#54232F] border-[#EADBCB] hover:border-[#D9784A]'
                }`}
              >
                {val}
              </button>
            ))}
          </div>

          <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#EADBCB]/35 text-xs text-[#54232F]">
            <Info className="w-4 h-4 text-[#D9784A] shrink-0 mt-0.5" />
            <span>
              <strong>Illustrative Target Only:</strong> Estimates below are planning ratios for
              awareness, not audited historical outcomes.
            </span>
          </div>
        </div>

        {/* Result Column */}
        <div className="lg:col-span-6 rounded-3xl bg-[#54232F] text-[#FFF8F0] p-6 sm:p-7 space-y-5 shadow-lg">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-[#FFF8F0]/10">
              <ActiveIcon className="w-5 h-5 text-[#D9784A] mx-auto mb-1.5" />
              <div className="font-serif text-2xl font-bold">{reachDetails.peopleSupported}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#EADBCB]">
                Individuals
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FFF8F0]/10">
              <Users className="w-5 h-5 text-[#D9784A] mx-auto mb-1.5" />
              <div className="font-serif text-2xl font-bold">~{reachDetails.familiesLabel}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#EADBCB]">
                Households
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FFF8F0]/10">
              <Calendar className="w-5 h-5 text-[#D9784A] mx-auto mb-1.5" />
              <div className="font-serif text-2xl font-bold">{reachDetails.drivesLabel}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#EADBCB]">
                {reachDetails.drivesLabel === 1 ? 'Drive' : 'Drives'}
              </div>
            </div>
          </div>

          <p className="text-sm text-[#EADBCB] leading-relaxed">{reachDetails.summary}</p>

          <button
            type="button"
            onClick={() => onPledgeClick?.(reachDetails.pledgeType)}
            className="w-full py-3 rounded-full bg-[#D9784A] text-[#FFF8F0] hover:bg-[#FFF8F0] hover:text-[#54232F] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
          >
            {reachDetails.buttonLabel}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
