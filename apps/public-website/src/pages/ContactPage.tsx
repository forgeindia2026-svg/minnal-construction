import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ContactPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-amber-50 via-stone-50 to-white border-b border-stone-200 text-stone-900 pt-5 pb-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="inline-block mt-0 px-3 py-1 rounded-full bg-amber-100 text-[#B86628] text-xs font-bold uppercase tracking-widest">
            Get In Touch
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-3 text-stone-900">Contact Us</h1>
          <p className="text-stone-600 mt-3 max-w-xl">
            Visit our Krishnagiri office, call our engineering desk, or request a free site visit online.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-5 shadow-xs">
            <div className="flex items-start gap-4">
              <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-stone-900">Head Office</h3>
                <p className="text-sm text-stone-600 mt-0.5">
                  1/94A, Minnal Complex, Near Govt. Women&apos;s College, Perumal Nagar, Kattiganapalli, Krishnagiri - 635 001
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-stone-900">Phone &amp; WhatsApp</h3>
                <a href="tel:+919944842629" className="text-sm text-stone-700 hover:text-[#B86628] font-medium mt-0.5 block">
                  +91 99448 42629
                </a>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Mail className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-stone-900">Email</h3>
                <a href="mailto:minnalconstructions@outlook.com" className="text-sm text-stone-700 hover:text-[#B86628] font-medium mt-0.5 block">
                  minnalconstructions@outlook.com
                </a>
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
            className="block w-full text-center py-3 rounded-xl bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400"
          >
            Schedule a Free Site Visit →
          </Link>
        </div>

        <div className="rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-xs flex flex-col">
          <div className="w-full h-[320px] sm:h-[380px] bg-stone-100">
            <iframe
              title="Minnal Constructions Krishnagiri Office"
              width="100%"
              height="100%"
              style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src="https://maps.google.com/maps?q=Perumal%20Nagar,%20Kattiganapalli,%20Krishnagiri,%20Tamil%20Nadu%20635001&t=&z=15&ie=UTF8&iwloc=&output=embed"
            />
          </div>
          <div className="px-4 py-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs">
            <span className="font-medium text-stone-600">Perumal Nagar, Krishnagiri - 635 001</span>
            <a
              href="https://maps.google.com/?q=Perumal+Nagar+Kattiganapalli+Krishnagiri+635001"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#B86628] hover:underline"
            >
              Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
