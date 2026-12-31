import { useMutation } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { publicApi, PublicEnquiryResult } from '../services/api';

export function EnquiryPage() {
  const [searchParams] = useSearchParams();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [serviceType, setServiceType] = useState('Residential Construction');
  const [propertyType, setPropertyType] = useState('Independent House / Villa');
  const [approxArea, setApproxArea] = useState(searchParams.get('area') || '');
  const [budgetRange, setBudgetRange] = useState(searchParams.get('budget') || '');
  const [description, setDescription] = useState('');
  const [consentContact, setConsentContact] = useState(true);
  const [submitted, setSubmitted] = useState<PublicEnquiryResult | null>(null);

  const mutation = useMutation({
    mutationFn: publicApi.submitEnquiry,
    onSuccess: (data) => setSubmitted(data),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      fullName,
      phone,
      email: email || undefined,
      location: location || undefined,
      serviceType,
      propertyType,
      approxArea: approxArea ? Number(approxArea) : undefined,
      budgetRange: budgetRange || undefined,
      description: description || undefined,
      consentContact,
    });
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-stone-900 mb-2">Enquiry Submitted</h1>
          <p className="text-stone-600 mb-4">{submitted.message}</p>
          <div className="inline-block px-4 py-2 rounded-lg bg-stone-100 text-sm font-mono font-semibold text-stone-900">
            Reference: {submitted.referenceNumber}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold text-stone-900 mb-2">Request a Quote</h1>
      <p className="text-stone-600 mb-8">Share your project requirements and our engineering team will schedule a site visit.</p>

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-5 shadow-xs">
        {mutation.isError && (
          <div className="p-3 rounded bg-red-50 border border-red-200 text-sm text-red-700">
            Failed to submit enquiry. Please check your details and try again.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Full Name *</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Phone *</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">City / Location</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Service Type</label>
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white">
              <option>Residential Construction</option>
              <option>Commercial Construction</option>
              <option>Renovation &amp; Remodeling</option>
              <option>Turnkey Construction</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Property Type</label>
            <input value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Approx. Area (sq.ft)</label>
            <input type="number" value={approxArea} onChange={(e) => setApproxArea(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Budget / Package</label>
            <input placeholder="e.g. 40L - 60L" value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Project Description</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
        </div>

        <label className="flex items-center gap-2 text-sm text-stone-600">
          <input type="checkbox" checked={consentContact} onChange={(e) => setConsentContact(e.target.checked)} required />
          I consent to be contacted regarding this construction enquiry.
        </label>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full py-3 px-4 rounded-xl bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-50"
        >
          {mutation.isPending ? 'Submitting...' : 'Submit Enquiry'}
        </button>
      </form>
    </div>
  );
}
