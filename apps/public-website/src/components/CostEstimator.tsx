import { ArrowRight, Calculator } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const PACKAGES = [
  { id: 'standard', label: 'Standard', rate: 1950, tag: 'Essential' },
  { id: 'premium', label: 'Premium', rate: 2350, tag: 'Most Popular' },
  { id: 'luxury', label: 'Luxury', rate: 2850, tag: 'Bespoke' },
];

function formatInr(amount: number): string {
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(2)} Cr`;
  }
  return `₹${(amount / 100_000).toFixed(2)} Lakhs`;
}

export function CostEstimator() {
  const [area, setArea] = useState(2400);
  const [selectedPkg, setSelectedPkg] = useState(PACKAGES[1]);

  const totalCost = area * selectedPkg.rate;
  const structureCost = Math.round(totalCost * 0.55);
  const finishesCost = Math.round(totalCost * 0.30);
  const mepCost = totalCost - structureCost - finishesCost;

  const quoteUrl = `/quote?area=${area}&budget=${encodeURIComponent(formatInr(totalCost) + ' (' + selectedPkg.label + ')')}`;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="rounded-2xl sm:rounded-3xl bg-stone-950 text-white p-5 sm:p-10 lg:p-12 border border-stone-800 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400">
              <Calculator className="w-4 h-4" /> Instant Cost Estimator
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold mt-2">
              Estimate Your Build Cost in Seconds
            </h2>
            <p className="text-stone-400 text-sm mt-2">
              Adjust your built-up area and specification tier for a realistic turnkey budget range.
            </p>
          </div>

          {/* Area Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-stone-300">Built-up Area</label>
              <span className="text-lg font-bold text-amber-400 font-display">
                {area.toLocaleString()} sq.ft
              </span>
            </div>
            <input
              type="range"
              min={1000}
              max={8000}
              step={100}
              value={area}
              onChange={(e) => setArea(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-stone-500">
              <span>1,000 sq.ft</span>
              <span>4,500 sq.ft</span>
              <span>8,000 sq.ft</span>
            </div>
          </div>

          {/* Package Selector */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-stone-300">Select Specification Tier</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PACKAGES.map((pkg) => {
                const active = pkg.id === selectedPkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkg(pkg)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-700'
                    }`}
                  >
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-400">
                      {pkg.tag}
                    </span>
                    <p className="font-semibold text-base mt-0.5">{pkg.label}</p>
                    <p className="text-xs text-stone-400 mt-0.5">₹{pkg.rate.toLocaleString()} / sq.ft</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Result Card */}
        <div className="lg:col-span-5 bg-stone-900 rounded-2xl p-5 sm:p-7 border border-stone-800 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-stone-400">Estimated Turnkey Cost</p>
            <p className="text-3xl sm:text-4xl font-bold text-amber-400 font-display mt-1 whitespace-nowrap">
              {formatInr(totalCost)}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Based on {area.toLocaleString()} sq.ft × ₹{selectedPkg.rate.toLocaleString()}/sq.ft
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-stone-800 text-xs sm:text-sm">
            <div className="flex justify-between items-baseline gap-4">
              <span className="text-stone-400">RCC Structure &amp; Masonry (55%)</span>
              <span className="font-medium text-stone-200 shrink-0 whitespace-nowrap">{formatInr(structureCost)}</span>
            </div>
            <div className="flex justify-between items-baseline gap-4">
              <span className="text-stone-400">Flooring, Doors &amp; Paint (30%)</span>
              <span className="font-medium text-stone-200 shrink-0 whitespace-nowrap">{formatInr(finishesCost)}</span>
            </div>
            <div className="flex justify-between items-baseline gap-4">
              <span className="text-stone-400">Electrical &amp; Plumbing (15%)</span>
              <span className="font-medium text-stone-200 shrink-0 whitespace-nowrap">{formatInr(mepCost)}</span>
            </div>
          </div>

          <Link
            to={quoteUrl}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400 transition-colors"
          >
            Lock Estimate &amp; Request BOQ <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
