import { Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

const WORK_STEPS = [
  { step: 1, title: 'Planning & Approvals', desc: 'Final house plan & agreement signed', pct: '5% work' },
  { step: 2, title: 'Foundation Work', desc: 'Soil check, steel check & concrete test', pct: '13% work' },
  { step: 3, title: 'Pillars, Walls & Roof Slab', desc: 'Roof check, strength test & steel list', pct: '34% work' },
  { step: 4, title: 'Wiring & Pipe Work', desc: 'Water leak test & photos before plastering', pct: '12% work' },
  { step: 5, title: 'Plastering & Waterproofing', desc: '14-day water curing & bathroom leak test', pct: '14% work' },
  { step: 6, title: 'Painting, Finishing & Keys', desc: 'Small fixes done, papers given & 1-year warranty', pct: '22% work' },
];

const LOCAL_TOWNS = [
  {
    name: 'Krishnagiri',
    desc: 'Krishnagiri local rules / DTCP approval & hard rock soil check',
  },
  {
    name: 'Hosur',
    desc: 'Hosur / SIPCOT area rules & red-soil foundation check',
  },
  {
    name: 'Dharmapuri',
    desc: 'DTCP house plan help & borewell / water tank sizing advice',
  },
];

export function WorkStepsSection() {
  return (
    <>
      {/* 6 Easy Work Steps */}
      <section className="py-16 sm:py-20 bg-[#FAF7F0] border-t border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-800">6 EASY WORK STEPS</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-stone-900 mt-1 leading-tight">
              You pay only after work is done and checked
            </h2>
            <p className="text-sm sm:text-base text-stone-600 mt-3 max-w-2xl">
              Every house moves step by step through 6 checked stages. Strength tests, pipe photos before plastering,
              and a 1-year free repair warranty keep your family safe.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200 shadow-sm divide-y divide-stone-100 overflow-hidden">
            {WORK_STEPS.map((s) => (
              <div key={s.step} className="px-6 py-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="text-sm font-bold text-amber-800 mt-0.5">{s.step}.</span>
                  <div>
                    <h3 className="font-bold text-stone-900 text-base">{s.title}</h3>
                    <p className="text-sm text-stone-500 mt-0.5">{s.desc}</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-amber-800 shrink-0">{s.pct}</span>
              </div>
            ))}
          </div>

          {/* Local Town Rules & Soil Help */}
          <div className="bg-white/90 rounded-3xl border border-stone-200 p-6 sm:p-8">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-800">LOCAL TOWN RULES &amp; SOIL HELP</span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-5 pt-4 border-t border-stone-200">
              {LOCAL_TOWNS.map((t) => (
                <div key={t.name}>
                  <h4 className="font-bold text-stone-900 text-base">{t.name}</h4>
                  <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{t.desc}</p>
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
