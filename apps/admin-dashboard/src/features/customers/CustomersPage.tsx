import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mail, Phone, UserPlus, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { cmsApi } from '../../services/api';

export function CustomersPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['customers'], queryFn: cmsApi.listCustomers });
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [billingAddress, setBillingAddress] = useState('');

  const createMut = useMutation({
    mutationFn: cmsApi.createCustomer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      setShowCreate(false);
      setName('');
      setPhone('');
      setEmail('');
      setBillingAddress('');
    },
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    createMut.mutate({
      name,
      phone,
      email: email || undefined,
      billingAddress: billingAddress || undefined,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-stone-900">Customers</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#181614] text-white text-xs sm:text-sm font-semibold hover:bg-stone-800 shrink-0"
        >
          <UserPlus className="w-4 h-4 text-amber-400" /> Add Customer
        </button>
      </div>

      {/* Mobile Colorful Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">Loading...</div>
        ) : !data?.content.length ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No customers yet.</div>
        ) : (
          data.content.map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-gradient-to-br from-[#1B3B2B] to-[#0F241A] text-white p-3.5 shadow-sm space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-emerald-300/90">#{c.customerCode}</span>
                  <h3 className="font-bold text-base text-white leading-snug">{c.name}</h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white text-emerald-900 text-[10px] font-bold uppercase shrink-0">
                  {c.status}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/15">
                  <Phone className="w-3 h-3 text-amber-300" /> {c.phone}
                </span>
                {c.email && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/15">
                    <Mail className="w-3 h-3 text-amber-300" /> {c.email}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-xl border border-stone-200 overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF7F0] border-b border-stone-200 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3 whitespace-nowrap">Code</th>
              <th className="px-4 py-3 whitespace-nowrap">Name</th>
              <th className="px-4 py-3 whitespace-nowrap">Phone</th>
              <th className="px-4 py-3 whitespace-nowrap">Email</th>
              <th className="px-4 py-3 whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {isLoading ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
            ) : !data?.content.length ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No customers yet.</td></tr>
            ) : (
              data.content.map((c) => (
                <tr key={c.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{c.customerCode}</td>
                  <td className="px-4 py-3 font-semibold text-stone-900 whitespace-nowrap">{c.name}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{c.phone}</td>
                  <td className="px-4 py-3 text-stone-600 whitespace-nowrap">{c.email || '-'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Customer Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="font-bold text-stone-900 text-lg">Add New Customer</h2>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Full Name *</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Phone *</label>
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Address / Location</label>
              <input value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm" />
            </div>
            <button type="submit" disabled={createMut.isPending} className="w-full py-2.5 rounded-xl bg-[#181614] text-white text-sm font-semibold hover:bg-stone-800">
              {createMut.isPending ? 'Saving...' : 'Save Customer'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
