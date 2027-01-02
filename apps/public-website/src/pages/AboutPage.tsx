import { Award, CheckCircle2, Shield, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-amber-50 via-stone-50 to-white border-b border-stone-200 text-stone-900 pt-5 pb-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="inline-block mt-0 px-3 py-1 rounded-full bg-amber-100 text-[#B86628] text-xs font-bold uppercase tracking-widest">
            About Minnal Constructions
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-3 max-w-2xl text-stone-900">
            15+ Years of Engineering Excellence &amp; Transparent Delivery
          </h1>
          <p className="text-stone-600 mt-4 max-w-2xl leading-relaxed">
            Founded in 2011, Minnal Constructions has delivered over 120 residential villas, commercial complexes, and turnkey interiors across Tamil Nadu with zero hidden costs.
          </p>

          {/* Key Company Stats */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { value: '120+', label: 'Projects Delivered' },
              { value: '98%', label: 'On-Time Handover' },
              { value: '100%', label: 'Daily Site Reporting' },
              { value: '10-Yr', label: 'Structural Warranty' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-sm"
              >
                <p className="text-xl sm:text-3xl font-bold text-amber-600 font-display">{stat.value}</p>
                <p className="text-xs sm:text-sm text-stone-600 mt-1 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <img
          src="/images/project-interior.jpg"
          alt="Luxury residential interior built by Minnal Constructions"
          className="rounded-2xl shadow-lg object-cover w-full h-80 sm:h-96"
        />
        <div className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">Why Homeowners & Businesses Trust Us</h2>
          <p className="text-stone-600 leading-relaxed">
            Construction shouldn't be stressful or opaque. Our digital Construction Management System gives every client real-time visibility into daily progress reports, stage milestones, material quality checks, and payment receipts.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white border border-stone-200 flex items-start gap-3">
              <Shield className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-sm">10-Year Structural Warranty</h3>
                <p className="text-xs text-stone-500 mt-0.5">IS-code compliant structural design & tested materials.</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-stone-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-sm">Fixed-Price BOQ</h3>
                <p className="text-xs text-stone-500 mt-0.5">Itemized quotations with zero surprise escalations.</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-stone-200 flex items-start gap-3">
              <Users className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-sm">Dedicated Site Engineer</h3>
                <p className="text-xs text-stone-500 mt-0.5">Daily photo updates & quality inspection logs.</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-stone-200 flex items-start gap-3">
              <Award className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-sm">On-Time Handover</h3>
                <p className="text-xs text-stone-500 mt-0.5">98% projects handed over on or before schedule.</p>
              </div>
            </div>
          </div>
          <Link
            to="/quote"
            className="inline-block px-6 py-3 rounded-md bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800"
          >
            Book a Free Site Consultation
          </Link>
        </div>
      </section>
    </div>
  );
}
