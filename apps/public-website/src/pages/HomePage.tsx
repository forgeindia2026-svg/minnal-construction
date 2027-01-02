import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Building,
  CheckCircle2,
  Compass,
  HardHat,
  Home,
  Layers,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CostEstimator } from '../components/CostEstimator';
import { FaqSection } from '../components/FaqSection';
import { HeroSlider } from '../components/HeroSlider';
import { HomeContactSection } from '../components/HomeContactSection';
import { PackagesSection } from '../components/PackagesSection';
import { WorkStepsSection } from '../components/WorkStepsSection';
import { publicApi } from '../services/api';

const FALLBACK_SERVICES = [
  {
    id: '1',
    title: 'Residential Villas & Homes',
    summary: 'Custom independent villas, duplexes, and apartment complexes engineered for longevity and comfort.',
    icon: Home,
  },
  {
    id: '2',
    title: 'Commercial & Office Spaces',
    summary: 'Modern office towers, retail showrooms, and industrial facilities delivered on schedule.',
    icon: Building,
  },
  {
    id: '3',
    title: 'Turnkey & Interiors',
    summary: 'End-to-end design-build execution from soil testing and approvals to bespoke interior handover.',
    icon: Layers,
  },
];

const SHOWCASE_PROJECTS = [
  {
    id: 'showcase-1',
    slug: 'aurum-crest-villa',
    title: 'Aurum Crest Luxury Villa',
    category: 'Residential',
    location: 'ECR, Chennai • 4,800 sq.ft',
    summary: 'Contemporary teak-and-concrete residence with cantilevered deck, lap pool, and landscaped courtyard.',
    coverImageUrl: '/images/hero-villa.jpg',
    completionStatus: 'COMPLETED',
    completionYear: 2026,
  },
  {
    id: 'showcase-2',
    slug: 'crestline-tech-park',
    title: 'Crestline Commercial Tower',
    category: 'Commercial',
    location: 'OMR, Chennai • 28,000 sq.ft',
    summary: 'Grade-A glass curtain wall office complex with basement parking and solar rooftop.',
    coverImageUrl: '/images/project-commercial.jpg',
    completionStatus: 'COMPLETED',
    completionYear: 2025,
  },
  {
    id: 'showcase-3',
    slug: 'veranda-penthouse-interiors',
    title: 'Veranda Double-Height Residence',
    category: 'Turnkey',
    location: 'Boat Club Rd • 3,600 sq.ft',
    summary: 'Bespoke turnkey interior fit-out featuring Italian marble flooring, oak paneling, and cove lighting.',
    coverImageUrl: '/images/project-interior.jpg',
    completionStatus: 'COMPLETED',
    completionYear: 2026,
  },
];

const TESTIMONIALS = [
  {
    name: 'Raghavan Sundaram',
    project: '4,200 sq.ft Villa • Adyar',
    quote:
      'Every morning I received site photos and material logs through their portal. Zero hidden costs and handed over 2 weeks ahead of schedule.',
  },
  {
    name: 'Meenakshi Iyer',
    project: 'Commercial Showroom • Anna Nagar',
    quote:
      'Their itemized BOQ quotation gave us complete clarity before we signed. Structural quality and finishing exceeded expectations.',
  },
  {
    name: 'Vikramaditya Nair',
    project: 'Turnkey Duplex • Coimbatore',
    quote:
      'Working with Minnal felt effortless. Their site engineers handled every inspection and municipal approval smoothly.',
  },
];

export function HomePage() {
  const { data: services } = useQuery({
    queryKey: ['public-services'],
    queryFn: publicApi.getServices,
    retry: false,
  });

  const { data: projects } = useQuery({
    queryKey: ['public-projects'],
    queryFn: publicApi.getProjects,
    retry: false,
  });

  const displayProjects = projects && projects.length > 0 ? projects : SHOWCASE_PROJECTS;
  const primaryProject = displayProjects[0];
  const secondaryProjects = displayProjects.slice(1, 3);

  return (
    <div>
      {/* Architectural Hero Slider (4 Slides) */}
      <HeroSlider />

      {/* About Minnal Constructions */}
      <section className="bg-gradient-to-b from-[#FAF7F0] to-white border-b border-stone-200/80 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B86628]/10 border border-[#B86628]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B86628]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B86628]">
                About Minnal Constructions
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-bold text-[#181614] leading-[1.18] tracking-tight">
              Strong &amp; Honest Home Building Across{' '}
              <span className="text-[#B86628]">Krishnagiri, Hosur &amp; Dharmapuri</span>
            </h2>

            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Led by <strong className="text-stone-900">Vignesh Sivakumar</strong> at our Perumal Nagar office, Minnal Constructions builds independent villas, duplex homes, and commercial spaces with transparent BOQ pricing, branded materials, daily site photo updates, and a 1-year free repair warranty.
            </p>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 pt-2">
              <Link
                to="/about"
                className="px-4 sm:px-6 py-3 rounded-xl bg-[#B86628] text-white text-xs sm:text-sm font-bold hover:bg-[#9f5620] transition-colors inline-flex items-center justify-center gap-1.5 shadow-md shadow-[#B86628]/20"
              >
                About Company <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/track"
                className="px-4 sm:px-6 py-3 rounded-xl bg-white border border-stone-300 text-stone-800 text-xs sm:text-sm font-semibold hover:border-[#B86628] hover:text-[#B86628] transition-colors inline-flex items-center justify-center"
              >
                Track My Site
              </Link>
            </div>
          </div>

          {/* Architectural Trust Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#181614] text-white p-5 sm:p-6 shadow-xl border border-amber-500/20 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-400">
                  The Minnal Standard
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-semibold">
                  100% Transparent
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3.5 p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">6-Step Stage Billing</p>
                    <p className="text-xs text-stone-400">Pay only after each milestone inspection</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Daily Live Photo Updates</p>
                    <p className="text-xs text-stone-400">Real site progress &amp; material logs on your phone</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">1-Year Free Repair Warranty</p>
                    <p className="text-xs text-stone-400">Plus 10-year structural safety assurance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento-Grid Featured Portfolio */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-8 sm:pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700">Signature Builds</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">Featured Portfolio</h2>
          </div>
          <Link to="/projects" className="text-sm font-semibold text-amber-700 hover:underline flex items-center gap-1">
            Explore All Projects <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Primary Large Bento Card */}
          <Link
            to={projects && projects.length > 0 ? `/projects/${primaryProject.slug}` : '/projects'}
            className="lg:col-span-7 group relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-72 sm:min-h-96 bg-stone-900 flex items-end"
          >
            <img
              src={primaryProject.coverImageUrl || '/images/hero-villa.jpg'}
              alt={primaryProject.title}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-transparent" />
            <div className="relative p-5 sm:p-9 text-white w-full">
              <span className="inline-block px-2.5 py-1 rounded-md bg-white/15 backdrop-blur text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-2.5">
                {primaryProject.category} • {primaryProject.location}
              </span>
              <h3 className="text-xl sm:text-3xl font-bold">{primaryProject.title}</h3>
              <p className="text-stone-300 text-xs sm:text-sm mt-1.5 max-w-lg line-clamp-2">{primaryProject.summary}</p>
            </div>
          </Link>

          {/* Two Stacked Bento Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-5 sm:gap-6">
            {secondaryProjects.map((p, idx) => (
              <Link
                key={p.id}
                to={projects && projects.length > 0 ? `/projects/${p.slug}` : '/projects'}
                className="group relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-48 bg-stone-900 flex items-end"
              >
                <img
                  src={p.coverImageUrl || SHOWCASE_PROJECTS[(idx + 1) % SHOWCASE_PROJECTS.length].coverImageUrl}
                  alt={p.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-transparent" />
                <div className="relative p-5 sm:p-6 text-white">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    {p.category} • {p.location}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold mt-1">{p.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Cost Estimator */}
      <CostEstimator />

      {/* Turnkey Packages Comparison */}
      <PackagesSection />

      {/* 6 Easy Work Steps, Local Town Rules & Free Site Visit */}
      <WorkStepsSection />

      {/* Services */}
      <section className="bg-white border-y border-stone-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-700">What We Do</span>
              <h2 className="text-3xl font-bold text-stone-900 mt-1">Our Core Services</h2>
            </div>
            <Link to="/services" className="text-sm font-semibold text-amber-700 hover:underline flex items-center gap-1">
              View All Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services && services.length > 0
              ? services.slice(0, 3).map((svc) => (
                  <div key={svc.id} className="p-7 bg-stone-50 rounded-2xl border border-stone-200 hover:border-amber-500 transition-all">
                    <Layers className="w-8 h-8 text-amber-600 mb-4" />
                    <h3 className="text-lg font-semibold text-stone-900 mb-2">{svc.title}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed">{svc.summary}</p>
                  </div>
                ))
              : FALLBACK_SERVICES.map((svc) => (
                  <div key={svc.id} className="p-7 bg-stone-50 rounded-2xl border border-stone-200 hover:border-amber-500 transition-all">
                    <svc.icon className="w-8 h-8 text-amber-600 mb-4" />
                    <h3 className="text-lg font-semibold text-stone-900 mb-2">{svc.title}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed">{svc.summary}</p>
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* Why Homeowners Trust Minnal */}
      <section className="bg-[#FAF7F0] py-16 sm:py-20 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <img
              src="/images/project-interior.jpg"
              alt="Quality craftsmanship by Minnal Constructions"
              className="rounded-3xl shadow-md object-cover w-full h-72 sm:h-96"
            />
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B86628]">
                Why Choose Minnal
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] mt-1">
                Built on Engineering Discipline &amp; Complete Transparency
              </h2>
              <p className="text-stone-600 text-sm sm:text-base mt-3 leading-relaxed">
                Since 2011, we have helped families and businesses across South India build without cost overruns, material compromises, or missed deadlines. Every project is backed by a dedicated site engineer and live digital tracking.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Zero Hidden Costs',
                  desc: 'Itemized fixed-price quotation locked before construction begins.',
                },
                {
                  title: 'Stage-Wise Payments',
                  desc: 'Pay only as each construction milestone is completed and verified.',
                },
                {
                  title: '10-Year Structural Warranty',
                  desc: 'IS-code compliant RCC design with branded, lab-tested materials.',
                },
                {
                  title: 'Daily Photo Updates',
                  desc: 'Track site progress, workforce, and quality checks from your phone.',
                },
              ].map((item) => (
                <div key={item.title} className="p-4 rounded-2xl bg-white border border-stone-200/80">
                  <h3 className="font-semibold text-sm text-[#222222]">{item.title}</h3>
                  <p className="text-xs text-stone-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B86628] hover:underline"
            >
              Read Our Story &amp; Quality Standards <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-stone-950 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">Our Process</span>
            <h2 className="text-3xl font-bold text-white mt-1">How We Deliver Every Project</h2>
            <p className="text-stone-400 text-sm mt-2">
              A transparent 4-stage journey from your first plot visit to key handover.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Compass, step: '01', title: 'Site Visit & Estimate', desc: 'Plot inspection, soil check, and transparent item-wise quotation.' },
              { icon: HardHat, step: '02', title: 'Design & Approvals', desc: 'Structural drawings, municipal permits, and milestone schedule.' },
              { icon: ShieldCheck, step: '03', title: 'Daily Photo Updates', desc: 'Verified materials, quality checklists, and daily site photo updates.' },
              { icon: CheckCircle2, step: '04', title: 'Inspection & Handover', desc: 'Multi-point snag check, warranty docs, and key handover.' },
            ].map((item) => (
              <div key={item.step} className="p-5 sm:p-6 bg-stone-900 rounded-2xl border border-stone-800 hover:border-amber-500/50 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/25 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-amber-400" />
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-stone-800 text-[11px] font-mono font-bold text-amber-300">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="font-semibold text-white mb-1.5">{item.title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-stone-100 border-t border-stone-200 py-8 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-6 sm:mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700">Client Stories</span>
            <h2 className="text-3xl font-bold text-stone-900 mt-1">What Our Clients Say</h2>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="w-[84%] sm:w-[65%] md:w-auto snap-center shrink-0 whitespace-normal bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col"
              >
                <div className="flex gap-1 text-amber-500 mb-4">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-stone-700 leading-relaxed flex-1">“{t.quote}”</p>
                <div className="mt-5 pt-4 border-t border-stone-100">
                  <p className="font-semibold text-sm text-stone-900">{t.name}</p>
                  <p className="text-xs text-stone-500">{t.project}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us & Send an Enquiry */}
      <HomeContactSection />

      {/* Frequently Asked Questions */}
      <FaqSection />
    </div>
  );
}
