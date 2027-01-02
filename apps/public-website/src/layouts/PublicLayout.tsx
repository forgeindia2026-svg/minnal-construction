import { Clapperboard, Phone, Mail, MapPin, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ReelsViewerModal } from '../components/ReelsViewerModal';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/reels', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [reelsOpen, setReelsOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      {/* Top Info Bar */}
      <div className="bg-stone-950 text-stone-300 text-xs py-2 border-b border-stone-800 hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-amber-400" /> +91 99448 42629</span>
            <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-amber-400" /> minnalconstructions@outlook.com</span>
          </div>
          <span>Mon – Sat: 9:00 AM – 6:30 PM • Krishnagiri, India</span>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-30 bg-stone-950/95 backdrop-blur border-b border-stone-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 font-semibold text-lg tracking-tight text-white">
            <img src="/images/minnal-logo.jpg" alt="Minnal Constructions" className="h-10 w-10 rounded-lg object-cover border border-amber-400/30" />
            <div className="leading-tight">
              <span className="block">Minnal Constructions</span>
              <span className="block text-[10px] font-normal tracking-wider text-amber-400 uppercase">Striking Excellence in Construction</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  isActive ? 'text-amber-400 font-semibold' : 'text-stone-300 hover:text-white transition-colors'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              onClick={() => setReelsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-stone-900 border border-stone-700 text-amber-400 text-sm font-semibold hover:bg-stone-800 transition-colors"
              title="Watch Site Reels"
            >
              <Clapperboard className="w-4 h-4" /> Reels
            </button>
            <Link
              to="/track"
              className="px-3.5 py-2 rounded-md border border-stone-700 text-stone-200 text-sm font-medium hover:bg-stone-800 transition-colors"
            >
              Customer Portal
            </Link>
            <Link
              to="/quote"
              className="px-4 py-2 rounded-md bg-amber-500 text-stone-950 text-sm font-semibold hover:bg-amber-400 transition-colors"
            >
              Request a Quote
            </Link>
          </div>

          <div className="lg:hidden flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setReelsOpen(true)}
              className="p-2 rounded-md text-amber-400 hover:bg-stone-800 relative"
              aria-label="Watch Reels"
              title="Watch Reels"
            >
              <Clapperboard className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-md text-stone-200 hover:bg-stone-800"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer (outside sticky backdrop-blur header so fixed inset-0 covers full viewport) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[82vw] h-dvh bg-[#181614] border-l border-stone-800 flex flex-col shadow-2xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-stone-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <img src="/images/minnal-logo.jpg" alt="Minnal" className="h-8 w-8 rounded-lg object-cover border border-amber-400/40" />
                <span className="text-sm font-bold text-white">Menu</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800"
                aria-label="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-amber-500/15 text-amber-400 font-semibold border-l-2 border-amber-400'
                        : 'text-stone-200 hover:bg-stone-800/70 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="p-4 border-t border-stone-800 space-y-2.5 bg-[#141210] shrink-0">
              <Link
                to="/track"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-xl border border-stone-700 text-stone-100 hover:bg-stone-800 text-sm font-semibold"
              >
                Customer Portal
              </Link>
              <Link
                to="/quote"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-bold"
              >
                Request a Quote
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-stone-950 text-stone-300 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 text-white font-semibold text-lg mb-3">
              <img src="/images/minnal-logo.jpg" alt="Minnal Constructions" className="h-10 w-10 rounded-lg object-cover border border-amber-400/30" />
              <span>Minnal Constructions</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
              Strong &amp; Honest Home Building
            </p>
            <p className="text-sm text-stone-400 leading-relaxed max-w-md">
              End-to-end residential, commercial, and turnkey construction delivered with transparent BOQ pricing, daily site reporting, and 1-year free repair warranty.
            </p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-3">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-amber-400">About Us</Link></li>
              <li><Link to="/services" className="hover:text-amber-400">Services</Link></li>
              <li><Link to="/projects" className="hover:text-amber-400">Project Portfolio</Link></li>
              <li><Link to="/quote" className="hover:text-amber-400">Request a Quote</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium mb-3">Contact</h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-amber-400" /> +91 99448 42629</li>
              <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-amber-400" /> minnalconstructions@outlook.com</li>
              <li className="flex items-start gap-2"><MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" /> 1/94A, Minnal Complex, Near Govt. Women&apos;s College, Perumal Nagar, Kattiganapalli, Krishnagiri - 635 001</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-stone-900 pt-4 pb-20 sm:pb-5 text-center text-xs text-stone-500">
          © {new Date().getFullYear()} Minnal Constructions. All rights reserved.
        </div>
      </footer>

      {/* Floating Quick Quote Button */}
      <Link
        to="/quote"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-amber-500 text-stone-950 font-semibold text-xs shadow-xl hover:bg-amber-400 transition-transform hover:scale-105"
      >
        <Phone className="w-4 h-4" /> Free Site Visit
      </Link>

      {/* Instagram-style Fullscreen Reels Viewer */}
      <ReelsViewerModal open={reelsOpen} onClose={() => setReelsOpen(false)} />
    </div>
  );
}
