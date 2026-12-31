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
    desc: 'Krishnagiri local rules / DTCP approval & hard rock soil check',
  },
  {
    name: 'Hosur',
    tag: 'SIPCOT & Red Soil',
    desc: 'Hosur / SIPCOT area rules & red-soil foundation check',
  },
  {
    name: 'Dharmapuri',
    tag: 'Plan & Borewell',
    desc: 'DTCP house plan help & borewell / water tank sizing advice',
  },
];

export function WorkStepsSection() {
  return (
    <>
      {/* 6 Easy Work Steps - Rich Card Grid */}
      <section className="py-16 sm:py-20 bg-[#FAF7F0] border-t border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" /> 6 Easy Work Steps
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-stone-900 mt-3 leading-tight">
                You pay only after work is done and checked
              </h2>
              <p className="text-sm sm:text-base text-stone-600 mt-2 max-w-2xl">
                Every house moves step by step through 6 checked stages. Strength tests, pipe photos before plastering,
                and a 1-year free repair warranty keep your family safe.
              </p>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-[#181614] text-amber-300 text-xs font-semibold shrink-0">
              100% Stage-Verified Billing • 1-Year Warranty
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WORK_STEPS.map((s) => (
              <div
                key={s.step}
                className="group bg-white rounded-3xl border border-stone-200 p-6 shadow-xs hover:shadow-xl hover:border-amber-500 hover:-translate-y-1 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-[#181614] text-amber-400 flex items-center justify-center shadow-sm">
                        <s.icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-stone-400">
                        Step {s.step}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                      {s.pct}% work
                    </span>
                  </div>
                  <h3 className="font-bold text-stone-900 text-lg">{s.title}</h3>
                  <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{s.desc}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-stone-100">
                  <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#B86628] to-amber-400"
                      style={{ width: `${Math.min(100, s.pct * 2.5)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Local Town Rules & Soil Help */}
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
              LOCAL TOWN RULES &amp; SOIL HELP
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {LOCAL_TOWNS.map((t) => (
                <div
                  key={t.name}
                  className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-[#B86628] p-6 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-stone-900 text-lg flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#B86628]" /> {t.name}
                    </h4>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {t.tag}
                    </span>
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Free Site Visit CTA */}
      <section className="bg-[#181614] text-white py-14 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">FREE SITE VISIT</span>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1">
              Planning to build, design, or repair a home in Krishnagiri?
            </h2>
            <p className="text-sm text-stone-300 mt-2">
              Meet Vignesh Sivakumar at our Perumal Nagar office or ask for a full price list using the cost calculator above.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:+919944842629"
              className="px-6 py-3.5 rounded-xl bg-[#D99B5E] text-stone-950 font-bold text-sm hover:bg-amber-400 transition-colors inline-flex items-center gap-2"
            >
              <Phone className="w-4 h-4" /> Call +91 99448 42629
            </a>
            <Link
              to="/quote"
              className="px-6 py-3.5 rounded-xl border border-stone-600 text-white font-semibold text-sm hover:border-amber-400 transition-colors"
            >
              Get Full Price List
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
