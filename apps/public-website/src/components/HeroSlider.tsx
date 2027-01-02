import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const HERO_SLIDES = [
  {
    image: '/images/hero-villa.jpg',
    badge: 'ISO-Grade Turnkey Construction • Chennai & South India',
    title: 'Architecture Meets Precision Engineering.',
    subtitle:
      'Fixed-price BOQ quotations, live daily progress reports with photos, and a 10-year structural warranty—tracked end-to-end.',
  },
  {
    image: '/images/project-commercial.jpg',
    badge: 'Commercial & Corporate Towers',
    title: 'High-Performance Spaces Built On Schedule.',
    subtitle:
      'Grade-A office complexes, retail showrooms, and industrial facilities engineered for structural durability and modern aesthetics.',
  },
  {
    image: '/images/project-interior.jpg',
    badge: 'Bespoke Turnkey Interiors',
    title: 'Crafted Interiors From Blueprint To Handover.',
    subtitle:
      'Italian marble, custom teak joinery, and smart lighting—executed by dedicated site engineers with daily photo updates.',
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[active];

  return (
    <section className="relative bg-stone-950 text-white overflow-hidden">
      {/* Background Slides with Crossfade */}
      {HERO_SLIDES.map((slide, idx) => (
        <img
          key={slide.image}
          src={slide.image}
          alt={slide.title}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-out ${
            idx === active ? 'opacity-50 scale-105' : 'opacity-0 scale-100'
          }`}
        />
      ))}

      <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/85 to-stone-950/35" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-7 pb-12 sm:py-24 lg:py-28">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.12] mb-4 sm:mb-6 sm:min-h-[2.2em]">
            {current.title}
          </h1>
          <p className="text-stone-200 text-base sm:text-lg mb-6 sm:mb-8 leading-relaxed max-w-xl">
            {current.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Link
              to="/quote"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 text-stone-950 font-semibold hover:bg-amber-400 transition-colors shadow-lg"
            >
              Request a Free Quote <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/projects"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 backdrop-blur border border-white/25 text-white font-medium hover:bg-white/20 transition-colors"
            >
              Explore Portfolio
            </Link>
          </div>
        </div>

        {/* Floating Stat Bar */}
        <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { value: '120+', label: 'Projects Delivered' },
            { value: '98%', label: 'On-Time Handover' },
            { value: '100%', label: 'Daily Site Reporting' },
            { value: '10-Yr', label: 'Structural Warranty' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-4 sm:p-5 rounded-2xl bg-stone-900/75 backdrop-blur-md border border-white/15"
            >
              <p className="text-xl sm:text-3xl font-bold text-amber-400 font-display">{stat.value}</p>
              <p className="text-xs sm:text-sm text-stone-300 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
