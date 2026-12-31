import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ContactPage() {
  return (
    <div>
      <section className="bg-stone-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">Get In Touch</span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Contact Us</h1>
          <p className="text-stone-300 mt-3 max-w-xl">
            Visit our office, call our engineering desk, or request a free site visit online.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-5">
            <div className="flex items-start gap-4">
              <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-stone-900">Head Office</h3>
                <p className="text-sm text-stone-600 mt-0.5">42 Anna Salai, Guindy Industrial Estate, Chennai, Tamil Nadu 600032</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-stone-900">Phone & WhatsApp</h3>
                <p className="text-sm text-stone-600 mt-0.5">+91 98765 43210 / 044-2250 1234</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Mail className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-stone-900">Email</h3>
                <p className="text-sm text-stone-600 mt-0.5">hello@minnalconstructions.in</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-stone-900">Working Hours</h3>
                <p className="text-sm text-stone-600 mt-0.5">Monday – Saturday: 9:00 AM – 6:30 PM</p>
              </div>
            </div>
          </div>

          <Link
            to="/quote"
            className="block w-full text-center py-3 rounded-md bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400"
          >
            Schedule a Free Site Visit →
          </Link>
        </div>

        <div className="rounded-xl overflow-hidden border border-stone-200 bg-white min-h-80">
          <iframe
            title="Minnal Constructions Location"
            className="w-full h-full min-h-80 border-0"
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=80.19%2C13.00%2C80.24%2C13.03&layer=mapnik"
          />
        </div>
      </section>
    </div>
  );
}
