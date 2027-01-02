import { ArrowRight, Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

type PackageId = 'standard' | 'premium' | 'luxury';

interface PackageItem {
  id: PackageId;
  name: string;
  rate: string;
  popular?: boolean;
  summary: string;
  highlights: string[];
  ctaLabel: string;
}

const PACKAGES: PackageItem[] = [
  {
    id: 'standard',
    name: 'Standard Package',
    rate: '₹1,950',
    summary: 'Dependable structural strength with clean, practical finishes for value-focused homes.',
    highlights: [
      'JSW or Kamdhenu steel bars',
      'UltraTech or Dalmia cement',
      'Clean vitrified tiles (up to ₹60 per sq.ft)',
      'Durable flush doors with aluminium windows',
      'Standard electrical and plumbing materials',
    ],
    ctaLabel: 'View Details',
  },
  {
    id: 'premium',
    name: 'Premium Package',
    rate: '₹2,350',
    popular: true,
    summary: 'Our signature residential specification balancing architectural elegance and long-term durability.',
    highlights: [
      'Tata Tiscon steel bars',
      'UltraTech or Ramco super-grade cement',
      'Granite or Kajaria branded tiles (up to ₹100 per sq.ft)',
      'Teak wood main door',
      'Premium electrical and plumbing materials',
    ],
    ctaLabel: 'Choose Premium',
  },
  {
    id: 'luxury',
    name: 'Luxury Package',
    rate: '₹2,850',
    summary: 'Bespoke architectural homes crafted with imported stone, full teak joinery, and smart readiness.',
    highlights: [
      'Tata Tiscon steel',
      'Premium weather-resistant cement',
      'Italian marble and natural wooden flooring options',
      'Full teak wood doors',
      'Luxury electrical and plumbing materials',
    ],
    ctaLabel: 'View Details',
  },
];

const COMPARISON_ROWS: {
  category: string;
  standard: string;
  premium: string;
  luxury: string;
}[] = [
  {
    category: 'Steel for Structure',
    standard: 'JSW or Kamdhenu steel bars for solid structural strength',
    premium: 'Tata Tiscon steel bars for higher strength and safety',
    luxury: 'Tata Tiscon steel with integral damp-proof protection',
  },
  {
    category: 'Cement Quality',
    standard: 'UltraTech or Dalmia cement for walls and roof slabs',
    premium: 'UltraTech or Ramco super-grade cement throughout',
    luxury: 'Premium weather-resistant cement for all-season durability',
  },
  {
    category: 'Flooring & Wall Tiles',
    standard: 'Clean vitrified tiles (up to ₹60 per sq.ft)',
    premium: 'Granite or Kajaria branded tiles (up to ₹100 per sq.ft)',
    luxury: 'Italian marble and natural wooden flooring options',
  },
  {
    category: 'Doors & Windows',
    standard: 'Durable flush doors with aluminium sliding windows',
    premium: 'Teak wood main door with weather-proof UPVC windows',
    luxury: 'Full teak wood doors with acoustic double-glazed windows',
  },
  {
    category: 'Electrical Materials',
    standard: 'Finolex fire-safe wiring with standard modular switches',
    premium: 'Havells or Legrand safety wiring and sleek modular switches',
    luxury: 'Schneider smart-home ready wiring and designer switches',
  },
  {
    category: 'Plumbing Materials',
    standard: 'Ashirvad or Finolex CPVC & PVC concealed piping',
    premium: 'Astral CPVC pressure-tested piping with noise insulation',
    luxury: 'Astral / Prince heavy-duty insulated concealed plumbing',
  },
  {
    category: 'Bathroom Fittings',
    standard: 'Hindware or Parryware taps, showers, and basins',
    premium: 'Jaquar or Kohler modern taps, showers, and basins',
    luxury: 'Kohler or Grohe designer luxury bathroom fittings',
  },
  {
    category: 'Painting',
    standard: 'Asian Paints Tractor Emulsion interior & Ace exterior',
    premium: 'Asian Paints Apcolite Premium interior & Apex exterior',
    luxury: 'Asian Paints Royale Luxury interior & Ultima weather-shield',
  },
  {
    category: 'Kitchen Finishing',
    standard: 'Black granite counter with stainless steel single-bowl sink',
    premium: 'Galaxy granite counter, dado tiles & Carysil quartz sink',
    luxury: 'Quartz / Italian stone counter with utility sink & chimney point',
  },
  {
    category: 'Engineering Supervision',
    standard: 'Dedicated site engineer with weekly quality checkpoints',
    premium: 'Senior site engineer with stage-wise structural audits',
    luxury: 'Principal project engineer with multi-tier quality inspections',
  },
  {
    category: 'Site Visit & Updates',
    standard: 'Daily photo updates and milestone progress summaries',
    premium: 'Daily photo updates, material logs & scheduled walkthroughs',
    luxury: 'Daily photo/video logs & priority architect site walkthroughs',
  },
];

export function PackagesSection() {
  const [detailPkg, setDetailPkg] = useState<PackageItem | null>(null);
  const [mobileIdx, setMobileIdx] = useState<number>(1); // Default to Premium (center)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailPkg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const renderPackageCard = (pkg: PackageItem) => {
    const isPremium = Boolean(pkg.popular);
    const quoteHref = `/quote?budget=${encodeURIComponent(`${pkg.name} (${pkg.rate}/sq.ft)`)}`;

    return (
      <div
        key={pkg.id}
        className={`relative rounded-2xl p-6 sm:p-8 flex flex-col border transition-all duration-300 hover:-translate-y-1 ${
          isPremium
            ? 'bg-white border-2 border-[#B86628] shadow-[0_16px_40px_-12px_rgba(184,102,40,0.22)]'
            : 'bg-white border-stone-200 shadow-sm hover:shadow-md hover:border-stone-300'
        }`}
      >
        <div className="flex items-center justify-between gap-3 mb-4 min-h-6">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
            {pkg.name}
          </span>
          {isPremium && (
            <span className="px-2.5 py-1 rounded-full bg-[#B86628] text-white text-[10px] font-bold uppercase tracking-wider">
              MOST POPULAR
            </span>
          )}
        </div>

        <div className="flex items-baseline gap-1.5 mb-3">
          <span className="text-3xl sm:text-4xl font-bold text-[#222222] font-display tracking-tight">
            {pkg.rate}
          </span>
          <span className="text-sm text-stone-500">/ sq.ft</span>
        </div>

        <p className="text-sm text-stone-600 leading-relaxed mb-6 pb-6 border-b border-stone-200/80">
          {pkg.summary}
        </p>

        <ul className="space-y-3.5 text-sm text-[#222222] flex-1 mb-8">
          {pkg.highlights.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span
                className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  isPremium ? 'bg-[#B86628]/15 text-[#B86628]' : 'bg-stone-100 text-[#B86628]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>

        {isPremium ? (
          <Link
            to={quoteHref}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#B86628] text-white text-sm font-semibold hover:bg-[#9f5620] transition-colors"
          >
            {pkg.ctaLabel} <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setDetailPkg(pkg)}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-white border border-stone-300 text-[#222222] text-sm font-semibold hover:bg-[#FAF7F0] hover:border-[#B86628]/50 transition-colors cursor-pointer"
          >
            {pkg.ctaLabel} <ArrowRight className="w-4 h-4 text-[#B86628]" />
          </button>
        )}
      </div>
    );
  };

  return (
    <section className="bg-[#F5EFE6] py-16 sm:py-24 border-y border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14 sm:space-y-16">
        {/* 1. Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B86628]">
              CLEAR MATERIAL GUIDE
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#222222] mt-2 tracking-tight">
              Compare Home Construction Packages
            </h2>
            <p className="text-stone-600 mt-3 text-sm sm:text-base leading-relaxed">
              Every package includes 2D &amp; 3D house plans, full engineering supervision, and daily photo updates from your site.
            </p>
          </div>
          <Link
            to="/quote"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#B86628] hover:text-[#96511e] transition-colors shrink-0"
          >
            Want a custom plan? Ask us <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 2. Three Premium Pricing Cards */}
        {/* Mobile: Centered Premium with Left/Right Switcher & Tabs */}
        <div className="md:hidden space-y-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white border border-stone-200 shadow-sm">
            {PACKAGES.map((pkg, idx) => {
              const active = idx === mobileIdx;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setMobileIdx(idx)}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#B86628] text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {pkg.id === 'standard' ? 'Standard' : pkg.id === 'premium' ? '★ Premium' : 'Luxury'}
                </button>
              );
            })}
          </div>

          <div className="relative">
            {renderPackageCard(PACKAGES[mobileIdx])}

            <button
              type="button"
              aria-label="Previous package"
              onClick={() => setMobileIdx((prev) => (prev - 1 + PACKAGES.length) % PACKAGES.length)}
              className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-stone-300 shadow-md flex items-center justify-center text-stone-700 hover:border-[#B86628] hover:text-[#B86628] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next package"
              onClick={() => setMobileIdx((prev) => (prev + 1) % PACKAGES.length)}
              className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-stone-300 shadow-md flex items-center justify-center text-stone-700 hover:border-[#B86628] hover:text-[#B86628] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Desktop / Tablet: 3-Column Grid with Premium in Center */}
        <div className="hidden md:grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {PACKAGES.map((pkg) => renderPackageCard(pkg))}
        </div>

        {/* Custom Quote CTA Bar */}
        <div className="rounded-2xl bg-[#FAF7F0] border border-stone-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-base sm:text-lg font-bold text-[#222222]">
              Want to mix and match materials for your home?
            </h4>
            <p className="text-sm text-stone-600 mt-0.5">
              Our civil engineers will prepare a tailored specification sheet and itemized estimate.
            </p>
          </div>
          <Link
            to="/quote"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#222222] text-white text-sm font-semibold hover:bg-stone-800 transition-colors shrink-0"
          >
            Get Custom Quote <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 4. Interactive Package Details Modal */}
      {detailPkg && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDetailPkg(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 bg-[#FAF7F0] border-b border-stone-200 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B86628]">
                  Full Package Specification
                </p>
                <h3 className="text-2xl font-bold text-[#222222] mt-1">
                  {detailPkg.name} — {detailPkg.rate} <span className="text-sm font-normal text-stone-500">/ sq.ft</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailPkg(null)}
                aria-label="Close package details"
                className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 hover:text-[#222222]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto divide-y divide-stone-100">
              {COMPARISON_ROWS.map((row) => (
                <div key={row.category} className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-6 text-sm">
                  <span className="font-semibold text-[#222222] shrink-0">{row.category}</span>
                  <span className="text-stone-600 sm:text-right">{row[detailPkg.id]}</span>
                </div>
              ))}
            </div>

            <div className="p-5 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDetailPkg(null)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Close
              </button>
              <Link
                to={`/quote?budget=${encodeURIComponent(`${detailPkg.name} (${detailPkg.rate}/sq.ft)`)}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#B86628] text-white text-sm font-semibold hover:bg-[#9f5620]"
              >
                Choose {detailPkg.name} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
