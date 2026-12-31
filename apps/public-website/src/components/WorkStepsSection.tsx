import {
  Building2,
  Droplets,
  FileCheck2,
  KeyRound,
  Layers,
  MapPin,
  Phone,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const WORK_STEPS = [
  { step: '01', title: 'Planning & Approvals', desc: 'Final house plan & agreement signed', pct: 5, icon: FileCheck2 },
  { step: '02', title: 'Foundation Work', desc: 'Soil check, steel check & concrete test', pct: 13, icon: Layers },
  { step: '03', title: 'Pillars, Walls & Roof Slab', desc: 'Roof check, strength test & steel list', pct: 34, icon: Building2 },
  { step: '04', title: 'Wiring & Pipe Work', desc: 'Water leak test & photos before plastering', pct: 12, icon: Zap },
  { step: '05', title: 'Plastering & Waterproofing', desc: '14-day water curing & bathroom leak test', pct: 14, icon: Droplets },
  { step: '06', title: 'Painting, Finishing & Keys', desc: 'Small fixes done, papers given & 1-year warranty', pct: 22, icon: KeyRound },
];

const LOCAL_TOWNS = [
  {
    name: 'Krishnagiri',
    tag: 'DTCP & Hard Rock',
    desc: 'Krishnagiri local rules / DTCP approval & hard rock soil check for strong foundation.',
  },
  {
    name: 'Hosur',
    tag: 'SIPCOT & Red Soil',
    desc: 'Hosur / SIPCOT area rules & red-soil foundation depth & reinforcement check.',
  },
  {
    name: 'Dharmapuri',
    tag: 'Plan & Borewell',
    desc: 'DTCP house plan help, borewell point & sump / overhead water tank sizing advice.',
  },
];

export function WorkStepsSection() {
  const [activeTown, setActiveTown] = useState(0);
  const town = LOCAL_TOWNS[activeTown];

  return (
    <>
      {/* 6 Easy Work Steps - Dark Luxury Connected Timeline */}
      <section className="py-14 sm:py-20 bg-[#181614] text-white border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Sticky Header + Interactive Local Town Tabs */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-300 bg-amber-500/15 border border-amber-400/30 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" /> 6 Easy Work Steps
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-white mt-3 leading-tight">
                You pay only after work is done &amp; checked
              </h2>
              <p className="text-sm text-stone-300 mt-2.5 leading-relaxed">
                Every house moves step by step through 6 checked stages. Strength tests, pipe photos before plastering,
                and a 1-year free repair warranty keep your family safe.
              </p>
            </div>

            {/* Interactive Town Selector */}
            <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-4 sm:p-5 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400 block">
                Local Town Rules &amp; Soil Help
              </span>
              <div className="flex flex-wrap gap-2">
                {LOCAL_TOWNS.map((t, idx) => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => setActiveTown(idx)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                      activeTown === idx
                        ? 'bg-amber-400 text-stone-950 shadow-sm'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" /> {t.name}
                  </button>
                ))}
              </div>
              <div className="pt-2 border-t border-stone-800">
                <span className="text-[11px] font-semibold text-amber-300">{town.tag}</span>
                <p className="text-sm text-stone-200 mt-1 leading-relaxed">{town.desc}</p>
              </div>
            </div>
          </div>

          {/* Right Connected Step Timeline */}
          <div className="lg:col-span-7 bg-stone-900/70 border border-stone-800 rounded-3xl p-5 sm:p-7">
            <div className="relative space-y-5">
              {WORK_STEPS.map((s, idx) => (
                <div key={s.step} className="relative flex items-start gap-4">
                  {idx < WORK_STEPS.length - 1 && (
                    <span className="absolute left-5 top-11 bottom-[-20px] w-px bg-stone-700" aria-hidden="true" />
                  )}
                  <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                    <s.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 pb-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-white text-sm sm:text-base">
                        <span className="text-amber-400 mr-1.5">{s.step}.</span>
                        {s.title}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 text-[11px] font-bold shrink-0">
                        {s.pct}%
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-stone-400 mt-0.5">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Free Site Visit CTA */}
      <section className="bg-gradient-to-r from-[#B86628] to-[#8F4A18] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-200">FREE SITE VISIT</span>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1">
              Planning to build, design, or repair a home in Krishnagiri?
            </h2>
            <p className="text-sm text-amber-100 mt-2">
              Meet Vignesh Sivakumar at our Perumal Nagar office or ask for a full price list using the cost calculator above.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:+919944842629"
              className="px-6 py-3.5 rounded-xl bg-[#181614] text-amber-300 font-bold text-sm hover:bg-black transition-colors inline-flex items-center gap-2 shadow-md"
            >
              <Phone className="w-4 h-4" /> Call +91 99448 42629
            </a>
            <Link
              to="/quote"
              className="px-6 py-3.5 rounded-xl bg-white/15 border border-white/30 text-white font-semibold text-sm hover:bg-white/25 transition-colors"
            >
              Get Full Price List
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
