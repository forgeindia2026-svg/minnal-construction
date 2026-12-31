import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, MapPin, Phone, Plus, Printer, Trash2, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { cmsApi, Customer, Quotation, QuotationItemPayload } from '../../services/api';

const QTN_GRADIENT: Record<string, string> = {
  DRAFT: 'from-[#334155] to-[#1E293B]',
  IN_REVIEW: 'from-[#92400E] to-[#5C2506]',
  APPROVED: 'from-[#16367A] to-[#0E2252]',
  SENT: 'from-[#1E40AF] to-[#1E3A8A]',
  ACCEPTED: 'from-[#0F5132] to-[#08331F]',
  CONVERTED: 'from-[#0F5132] to-[#08331F]',
};

export function QuotationsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['quotations'], queryFn: cmsApi.listQuotations });
  const { data: customers } = useQuery({ queryKey: ['customers'], queryFn: cmsApi.listCustomers });

  const customerMap = useMemo(() => {
    const map = new Map<string, Customer>();
    customers?.content.forEach((c) => map.set(c.id, c));
    return map;
  }, [customers]);

  const [viewQuotation, setViewQuotation] = useState<Quotation | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [projectCategory, setProjectCategory] = useState('Residential');
  const [siteAddress, setSiteAddress] = useState('');
  const [scopeOfWork, setScopeOfWork] = useState('');
  const [discountAmount, setDiscountAmount] = useState('0');
  const [taxPercent, setTaxPercent] = useState('18');
  const [items, setItems] = useState<QuotationItemPayload[]>([
    { description: 'RCC Foundation & Structural Work', unit: 'sq.ft', quantity: 2000, unitRate: 1200 },
  ]);

  const createMut = useMutation({
    mutationFn: cmsApi.createQuotation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      setShowCreate(false);
    },
  });

  const transitionMut = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'submit-review' | 'approve' | 'send' | 'accept' }) =>
      cmsApi.transitionQuotation(id, action),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['quotations'] }),
  });

  const deleteMut = useMutation({
    mutationFn: cmsApi.deleteDraftQuotation,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['quotations'] }),
  });

  const convertMut = useMutation({
    mutationFn: ({ id, projectName }: { id: string; projectName: string }) =>
      cmsApi.convertQuotationToProject(id, projectName),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const subtotal = items.reduce((sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.unitRate) || 0), 0);
  const discount = Number(discountAmount) || 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = (taxable * (Number(taxPercent) || 0)) / 100;
  const grandTotal = taxable + tax;

  const updateItem = (idx: number, field: keyof QuotationItemPayload, value: string | number) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    createMut.mutate({
      customerId,
      projectCategory,
      siteAddress: siteAddress || undefined,
      scopeOfWork: scopeOfWork || undefined,
      discountAmount: discount,
      taxPercent: Number(taxPercent) || 0,
      items,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Quotations</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" /> Create Quotation
        </button>
      </div>

      {/* Mobile Colorful Cards */}
      <div className="md:hidden space-y-4">
        {isLoading ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">Loading...</div>
        ) : !data?.content.length ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No quotations yet.</div>
        ) : (
          data.content.map((q) => {
            const cust = customerMap.get(q.customerId);
            const gradient = QTN_GRADIENT[q.status] || 'from-[#334155] to-[#1E293B]';
            return (
              <div key={q.id} className={`rounded-xl bg-gradient-to-br ${gradient} text-white p-3.5 shadow-sm space-y-2.5`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] text-amber-300">#{q.quotationNumber} • v{q.revisionNumber}</span>
                    <h3 className="font-bold text-base text-white leading-snug">{cust?.name ?? 'Customer'} <span className="text-xs font-normal text-white/75">• {q.projectCategory || 'Construction'}</span></h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-white text-slate-900 text-[10px] font-bold uppercase shrink-0">
                    {q.status}
                  </span>
                </div>

                <div className="flex items-center justify-between border-y border-white/15 py-2 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {cust?.phone && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/15">
                        <Phone className="w-3 h-3 text-amber-300" /> {cust.phone}
                      </span>
                    )}
                    {(q.siteAddress || q.scopeOfWork) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/15">
                        <MapPin className="w-3 h-3 text-amber-300" /> {q.siteAddress || q.scopeOfWork}
                      </span>
                    )}
                  </div>
                  <span className="text-base font-bold text-amber-300 shrink-0 ml-2">₹{q.totalAmount.toLocaleString()}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setViewQuotation(q)}
                    className="flex-1 py-2 px-3 rounded-lg bg-white text-slate-900 font-semibold text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" /> View / Print
                  </button>
                  {q.status === 'DRAFT' && (
                    <>
                      <button onClick={() => transitionMut.mutate({ id: q.id, action: 'submit-review' })} className="py-2.5 px-3 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs">Submit Review</button>
                      <button onClick={() => deleteMut.mutate(q.id)} className="col-span-2 py-2 px-3 rounded-xl bg-red-500/25 border border-red-300/30 text-red-100 font-semibold text-xs">Delete Draft</button>
                    </>
                  )}
                  {q.status === 'IN_REVIEW' && (
                    <button onClick={() => transitionMut.mutate({ id: q.id, action: 'approve' })} className="py-2.5 px-3 rounded-xl bg-emerald-400 text-stone-950 font-bold text-xs">Approve</button>
                  )}
                  {q.status === 'APPROVED' && (
                    <button onClick={() => transitionMut.mutate({ id: q.id, action: 'send' })} className="py-2.5 px-3 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs">Mark Sent</button>
                  )}
                  {q.status === 'SENT' && (
                    <button onClick={() => transitionMut.mutate({ id: q.id, action: 'accept' })} className="py-2.5 px-3 rounded-xl bg-emerald-400 text-stone-950 font-bold text-xs">Accept</button>
                  )}
                  {q.status === 'ACCEPTED' && (
                    <button
                      onClick={() => convertMut.mutate({ id: q.id, projectName: `${cust?.name ?? q.quotationNumber} - ${q.projectCategory || 'Project'}` })}
                      className="py-2.5 px-3 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs"
                    >
                      Convert to Site
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Quotation #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Category &amp; Site</th>
              <th className="px-4 py-3">Total Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
            ) : !data?.content.length ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No quotations yet.</td></tr>
            ) : (
              data.content.map((q) => {
                const cust = customerMap.get(q.customerId);
                return (
                  <tr key={q.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold text-slate-900">{q.quotationNumber}</span>
                      <span className="ml-1.5 text-xs text-slate-400">v{q.revisionNumber}</span>
                      <p className="text-[11px] text-slate-400 mt-0.5">{q.createdAt.slice(0, 10)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{cust?.name ?? 'Customer'}</p>
                      <p className="text-xs text-slate-500">{cust?.phone ?? '-'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-800">{q.projectCategory || '-'}</p>
                      <p className="text-xs text-slate-500 truncate max-w-[200px]">{q.siteAddress || q.scopeOfWork || 'No site address'}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">₹{q.totalAmount.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{q.status}</span>
                    </td>
                    <td className="px-4 py-3 flex flex-wrap gap-1.5">
                      <button
                        onClick={() => setViewQuotation(q)}
                        className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> View
                      </button>
                      {q.status === 'DRAFT' && (
                        <>
                          <button onClick={() => transitionMut.mutate({ id: q.id, action: 'submit-review' })} className="text-xs px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200">Submit Review</button>
                          <button onClick={() => deleteMut.mutate(q.id)} className="text-xs px-2.5 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100">Delete</button>
                        </>
                      )}
                      {q.status === 'IN_REVIEW' && (
                        <button onClick={() => transitionMut.mutate({ id: q.id, action: 'approve' })} className="text-xs px-2.5 py-1 rounded bg-emerald-600 text-white">Approve</button>
                      )}
                      {q.status === 'APPROVED' && (
                        <button onClick={() => transitionMut.mutate({ id: q.id, action: 'send' })} className="text-xs px-2.5 py-1 rounded bg-blue-600 text-white">Mark Sent</button>
                      )}
                      {q.status === 'SENT' && (
                        <button onClick={() => transitionMut.mutate({ id: q.id, action: 'accept' })} className="text-xs px-2.5 py-1 rounded bg-emerald-700 text-white">Accept</button>
                      )}
                      {q.status === 'ACCEPTED' && (
                        <button
                          onClick={() => convertMut.mutate({ id: q.id, projectName: `${cust?.name ?? q.quotationNumber} - ${q.projectCategory || 'Project'}` })}
                          className="text-xs px-2.5 py-1 rounded bg-slate-900 text-white"
                        >
                          Convert to Project
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* View / Print Quotation Modal */}
      {viewQuotation && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <span className="text-xs font-mono text-slate-500 block">
                  {viewQuotation.quotationNumber} • Rev v{viewQuotation.revisionNumber} • {viewQuotation.createdAt.slice(0, 10)}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                  Quotation for {customerMap.get(viewQuotation.customerId)?.name ?? 'Customer'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Phone: {customerMap.get(viewQuotation.customerId)?.phone ?? '-'}
                  {viewQuotation.siteAddress ? ` • Site: ${viewQuotation.siteAddress}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Print / PDF</span><span className="sm:hidden">Print</span>
                </button>
                <button type="button" onClick={() => setViewQuotation(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {viewQuotation.scopeOfWork && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                <span className="font-semibold text-slate-900">Scope of Work: </span>
                {viewQuotation.scopeOfWork}
              </div>
            )}

            {/* Mobile Line Items Cards (Rate & Amount visible!) */}
            <div className="sm:hidden space-y-2">
              {viewQuotation.items?.map((item) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-900">#{item.itemOrder} {item.description}</span>
                    <span className="font-bold text-slate-900 shrink-0">₹{item.lineAmount.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {item.quantity} {item.unit} × ₹{item.unitRate.toLocaleString()} / {item.unit}
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop Line Items Table */}
            <div className="hidden sm:block border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5">Unit</th>
                    <th className="px-4 py-2.5 text-right">Qty</th>
                    <th className="px-4 py-2.5 text-right">Rate</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewQuotation.items?.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{item.itemOrder}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{item.description}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-600">{item.unit}</td>
                      <td className="px-4 py-2.5 text-right">{item.quantity}</td>
                      <td className="px-4 py-2.5 text-right">₹{item.unitRate.toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-right font-medium">₹{item.lineAmount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <div className="w-full sm:w-72 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{viewQuotation.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <span>- ₹{viewQuotation.discountAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST ({viewQuotation.taxPercent}%)</span>
                  <span>₹{viewQuotation.taxAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total Amount</span>
                  <span>₹{viewQuotation.totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Quotation Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Create New Quotation</h2>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Customer *</label>
                <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
                  <option value="">Select Customer...</option>
                  {customers?.content.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.customerCode})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                <input value={projectCategory} onChange={(e) => setProjectCategory(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input placeholder="Site Address" value={siteAddress} onChange={(e) => setSiteAddress(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
              <input placeholder="Scope of Work summary" value={scopeOfWork} onChange={(e) => setScopeOfWork(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">BOQ Line Items</span>
                <button
                  type="button"
                  onClick={() => setItems([...items, { description: '', unit: 'sq.ft', quantity: 1, unitRate: 0 }])}
                  className="text-xs text-slate-900 font-medium hover:underline"
                >
                  + Add Item
                </button>
              </div>
              {items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input required placeholder="Description" value={item.description} onChange={(e) => updateItem(idx, 'description', e.target.value)} className="col-span-5 px-2.5 py-1.5 border border-slate-300 rounded text-xs" />
                  <input required placeholder="Unit" value={item.unit} onChange={(e) => updateItem(idx, 'unit', e.target.value)} className="col-span-2 px-2.5 py-1.5 border border-slate-300 rounded text-xs" />
                  <input required type="number" step="0.01" placeholder="Qty" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', Number(e.target.value))} className="col-span-2 px-2.5 py-1.5 border border-slate-300 rounded text-xs" />
                  <input required type="number" step="0.01" placeholder="Rate" value={item.unitRate} onChange={(e) => updateItem(idx, 'unitRate', Number(e.target.value))} className="col-span-2 px-2.5 py-1.5 border border-slate-300 rounded text-xs" />
                  <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} disabled={items.length === 1} className="col-span-1 text-red-500 disabled:opacity-30 flex justify-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 items-end">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Discount (₹)</label>
                <input type="number" value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">GST (%)</label>
                <input type="number" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-sm" />
              </div>
              <div className="col-span-2 text-right">
                <p className="text-xs text-slate-500">Estimated Total (incl. GST)</p>
                <p className="text-xl font-bold text-slate-900">₹{grandTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-md border border-slate-300 text-sm">Cancel</button>
              <button type="submit" disabled={createMut.isPending} className="px-5 py-2 rounded-md bg-slate-900 text-white text-sm font-medium">
                {createMut.isPending ? 'Saving...' : 'Create Draft Quotation'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
