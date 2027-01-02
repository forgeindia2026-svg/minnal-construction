import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../services/api';

const FALLBACK_PROJECTS = [
  {
    id: 'showcase-1',
    slug: 'aurum-crest-villa',
    title: 'Aurum Crest Luxury Villa',
    category: 'Residential',
    location: 'ECR, Chennai',
    summary: '4,800 sq.ft contemporary teak-and-concrete residence with cantilevered deck.',
    coverImageUrl: '/images/hero-villa.jpg',
    completionStatus: 'COMPLETED',
    completionYear: 2026,
  },
  {
    id: 'showcase-2',
    slug: 'crestline-tech-park',
    title: 'Crestline Commercial Tower',
    category: 'Commercial',
    location: 'OMR, Chennai',
    summary: '28,000 sq.ft Grade-A glass curtain wall office complex with solar rooftop.',
    coverImageUrl: '/images/project-commercial.jpg',
    completionStatus: 'COMPLETED',
    completionYear: 2025,
  },
  {
    id: 'showcase-3',
    slug: 'veranda-penthouse-interiors',
    title: 'Veranda Double-Height Residence',
    category: 'Turnkey',
    location: 'Boat Club Road, Chennai',
    summary: 'Bespoke turnkey interior fit-out featuring Italian marble flooring and oak paneling.',
    coverImageUrl: '/images/project-interior.jpg',
    completionStatus: 'COMPLETED',
    completionYear: 2026,
  },
];

const CATEGORIES = ['All', 'Residential', 'Commercial', 'Turnkey'];

export function ProjectsPage() {
  const [filter, setFilter] = useState('All');
  const { data: projects, isLoading } = useQuery({
    queryKey: ['public-projects'],
    queryFn: publicApi.getProjects,
    retry: false,
  });

  const hasLive = Boolean(projects && projects.length > 0);
  const list = hasLive ? projects! : FALLBACK_PROJECTS;
  const filtered = filter === 'All'
    ? list
    : list.filter((p) => p.category.toLowerCase() === filter.toLowerCase());

  return (
    <div>
      <section className="bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 border-t border-amber-500/25 border-b border-stone-800 text-white py-6 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">Portfolio</span>
          <h1 className="text-2xl sm:text-4xl font-bold mt-1.5">Our Delivered &amp; Ongoing Projects</h1>
          <p className="text-sm sm:text-base text-stone-300 mt-2 max-w-2xl">
            Explore residential villas, commercial spaces, and turnkey interior projects built across South India.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex flex-wrap gap-2 mb-5 sm:mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                filter === cat
                  ? 'bg-stone-900 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <p className="text-stone-500">Loading projects...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {filtered.map((p, idx) => (
              <Link
                key={p.id}
                to={hasLive ? `/projects/${p.slug}` : '/quote'}
                className="group bg-white rounded-2xl overflow-hidden border border-stone-200 hover:border-amber-500 transition-all flex flex-col"
              >
                <div className="h-52 bg-stone-200 overflow-hidden">
                  <img
                    src={p.coverImageUrl || FALLBACK_PROJECTS[idx % FALLBACK_PROJECTS.length].coverImageUrl}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">{p.category}</span>
                  <h2 className="text-lg font-semibold text-stone-900 mt-1">{p.title}</h2>
                  <p className="text-sm text-stone-600 mt-2 flex-1">{p.summary}</p>
                  <div className="text-xs text-stone-500 mt-4 pt-3 border-t border-stone-100">
                    {p.location || 'India'} • {p.completionStatus} {p.completionYear ? `(${p.completionYear})` : ''}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
