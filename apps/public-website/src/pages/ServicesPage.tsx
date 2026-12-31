import { useQuery } from '@tanstack/react-query';
import { Building, Hammer, Home, Layers, Paintbrush, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { publicApi } from '../services/api';

const DEFAULT_SERVICES = [
  { id: '1', title: 'Residential Construction', summary: 'Custom independent villas, duplex homes, and apartment buildings designed for modern living.', icon: Home },
  { id: '2', title: 'Commercial & Office Spaces', summary: 'Corporate offices, retail showrooms, and mixed-use commercial developments.', icon: Building },
  { id: '3', title: 'Turnkey Construction', summary: 'Single-point responsibility from architectural coordination and approvals to final key handover.', icon: Layers },
  { id: '4', title: 'Renovation & Remodeling', summary: 'Structural strengthening, floor additions, and complete modernization of existing properties.', icon: Hammer },
  { id: '5', title: 'Interior & Finishing Works', summary: 'Modular kitchens, wardrobes, false ceilings, Italian marble, and bespoke woodwork.', icon: Paintbrush },
  { id: '6', title: 'Structural & Civil Works', summary: 'Foundation engineering, RCC framing, waterproofing, and industrial flooring.', icon: Ruler },
];

export function ServicesPage() {
  const { data: cmsServices } = useQuery({
    queryKey: ['public-services'],
    queryFn: publicApi.getServices,
    retry: false,
  });

  const hasCms = cmsServices && cmsServices.length > 0;

  return (
    <div>
      <section className="bg-stone-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">What We Build</span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Our Construction Services</h1>
          <p className="text-stone-300 mt-3 max-w-2xl">
            Comprehensive engineering, architectural coordination, and turnkey execution tailored to your budget and timeline.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {hasCms
            ? cmsServices.map((s) => (
                <div key={s.id} className="p-6 bg-white rounded-xl border border-stone-200 hover:border-amber-500 transition-colors">
                  <Layers className="w-8 h-8 text-amber-600 mb-4" />
                  <h2 className="text-lg font-semibold text-stone-900 mb-2">{s.title}</h2>
                  <p className="text-sm text-stone-600 leading-relaxed">{s.summary}</p>
                </div>
              ))
            : DEFAULT_SERVICES.map((s) => (
                <div key={s.id} className="p-6 bg-white rounded-xl border border-stone-200 hover:border-amber-500 transition-colors">
                  <s.icon className="w-8 h-8 text-amber-600 mb-4" />
                  <h2 className="text-lg font-semibold text-stone-900 mb-2">{s.title}</h2>
                  <p className="text-sm text-stone-600 leading-relaxed">{s.summary}</p>
                </div>
              ))}
        </div>

        <div className="mt-12 p-8 rounded-2xl bg-stone-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold">Have a plot or commercial project in mind?</h3>
            <p className="text-stone-300 text-sm mt-1">Get a free site inspection and detailed item-wise BOQ estimate.</p>
          </div>
          <Link to="/quote" className="px-6 py-3 rounded-md bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400 shrink-0">
            Request a Quote
          </Link>
        </div>
      </section>
    </div>
  );
}
