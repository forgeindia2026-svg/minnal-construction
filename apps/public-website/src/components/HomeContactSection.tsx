import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { publicApi } from '../services/api';

export function HomeContactSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !notes.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await publicApi.submitEnquiry({
        fullName: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        description: notes.trim(),
        location: 'Krishnagiri',
        consentContact: true,
      });
      setSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setNotes('');
    } catch {
      setError('Could not submit enquiry right now. Please call +91 99448 42629.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 sm:py-20 bg-[#FAF7F0] border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Contact Details */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
              CONTACT US
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-stone-900 mt-3 leading-tight">
              Start Your Construction Journey
            </h2>
            <p className="text-sm sm:text-base text-stone-600 mt-2 leading-relaxed">
              Reach out to discuss your residential villa, commercial building, or renovation project with our Krishnagiri engineering team.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#181614] text-amber-400 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Phone</p>
                <a href="tel:+919944842629" className="text-sm font-semibold text-stone-900 hover:text-[#B86628]">
                  +91 99448 42629
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#181614] text-amber-400 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Email</p>
                <a href="mailto:minnalconstructions@outlook.com" className="text-sm font-semibold text-stone-900 hover:text-[#B86628]">
                  minnalconstructions@outlook.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#181614] text-amber-400 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Office Address</p>
                <p className="text-sm text-stone-800 leading-relaxed">
                  1/94A, Minnal Complex, Near Govt. Women&apos;s College, Perumal Nagar, Kattiganapalli, Krishnagiri - 635 001
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#181614] text-amber-400 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Business Hours</p>
                <p className="text-sm text-stone-800">Mon - Sat: 9:00 AM - 6:30 PM</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="tel:+919944842629"
              className="px-5 py-3 rounded-xl bg-amber-500 text-stone-950 font-bold text-sm hover:bg-amber-400 transition-colors inline-flex items-center gap-2 shadow-sm"
            >
              <Phone className="w-4 h-4" /> Call Now
            </a>
            <a
              href="mailto:minnalconstructions@outlook.com"
              className="px-5 py-3 rounded-xl bg-white border border-stone-300 text-stone-900 font-semibold text-sm hover:border-[#B86628] transition-colors inline-flex items-center gap-2"
            >
              <Mail className="w-4 h-4 text-[#B86628]" /> Email Us
            </a>
          </div>
        </div>

        {/* Right Send an Enquiry Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 shadow-lg p-6 sm:p-8">
          <h3 className="text-xl font-bold text-stone-900 mb-1">Send an Enquiry</h3>
          <p className="text-xs text-stone-500 mb-5">Get a free site visit &amp; item-wise BOQ estimate from Vignesh Sivakumar&apos;s team.</p>

          {sent ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-bold text-emerald-900 text-lg">Enquiry Received!</h4>
              <p className="text-sm text-emerald-800">Our Krishnagiri engineering team will call you shortly.</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 px-4 py-2 rounded-xl bg-[#181614] text-amber-300 text-xs font-bold"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B86628]/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Phone Number *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 99448 42629"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B86628]/40"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B86628]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Project Details *</label>
                <textarea
                  required
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us about your plot location, type of building, and timeline..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B86628]/40"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-[#181614] text-amber-300 font-bold text-sm hover:bg-stone-800 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
