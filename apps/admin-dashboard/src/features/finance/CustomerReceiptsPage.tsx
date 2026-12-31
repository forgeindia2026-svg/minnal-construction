import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Filter, Plus, Search, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { cmsApi } from '../../services/api';

type DateRangeKey = 'ALL' | 'THIS_MONTH' | 'LAST_MONTH' | 'FY_26_27' | 'FY_25_26';

export function CustomerReceiptsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeKey>('ALL');
  const [modeFilter, setModeFilter] = useState('ALL');
  const [showFilters, setShowFilters] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [projectId, setProjectId] = useState('');
  const [voucherNo, setVoucherNo] = useState('');
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [notes, setNotes] = useState('');

  const { data: receipts, isLoading } = useQuery({
    queryKey: ['company-customer-receipts'],
    queryFn: cmsApi.listAllCustomerReceipts,
  });
  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: cmsApi.listProjects,
  });

  const createMut = useMutation({
    mutationFn: () => {
      if (!projectId) throw new Error('Please select a project');
      const nextNum = String((receipts?.length ?? 0) + 1).padStart(3, '0');
      return cmsApi.recordSitePayment(projectId, {
        paymentDate,
        amount: Number(amount),
        paymentMethod,
        referenceNumber: voucherNo.trim() || `CR/26-27/${nextNum}`,
        notes: notes.trim() || undefined,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['company-customer-receipts'] });
      qc.invalidateQueries({ queryKey: ['company-finance-summary'] });
      setShowAdd(false);
      setVoucherNo('');
      setAmount('');
      setNotes('');
    },
  });

  const filtered = useMemo(() => {
    const now = new Date();
    const curY = now.getFullYear();
    const curM = now.getMonth();
    const q = search.trim().toLowerCase();

    return (receipts ?? []).filter((r, idx) => {
      const d = new Date(r.paymentDate);
      if (dateRange === 'THIS_MONTH' && (d.getFullYear() !== curY || d.getMonth() !== curM)) return false;
      if (dateRange === 'LAST_MONTH') {
        const lm = new Date(curY, curM - 1, 1);
        if (d.getFullYear() !== lm.getFullYear() || d.getMonth() !== lm.getMonth()) return false;
      }
      if (dateRange === 'FY_26_27' && (r.paymentDate < '2026-04-01' || r.paymentDate > '2027-03-31')) return false;
      if (dateRange === 'FY_25_26' && (r.paymentDate < '2025-04-01' || r.paymentDate > '2026-03-31')) return false;
      if (modeFilter !== 'ALL' && r.paymentMode !== modeFilter) return false;
      if (q) {
        const vno = r.referenceNumber || `CR/26-27/${String((receipts?.length ?? 0) - idx).padStart(3, '0')}`;
        const hay = `${vno} ${r.projectCode} ${r.projectName} ${r.customerName} ${r.paymentMode} ${r.notes ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [receipts, search, dateRange, modeFilter]);

  const totalAmount = filtered.reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const fmtInr = (v: number) => v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtDate = (iso: string) => {
    const parts = iso.split('-');
    return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : iso;
  };

  const exportCsv = () => {
    const rows = [
      ['Voucher no', 'Date', 'Project', 'Customer', 'Amount', 'Mode', 'Narration'],
      ...filtered.map((r, idx) => [
        r.referenceNumber || `CR/26-27/${String(filtered.length - idx).padStart(3, '0')}`,
        fmtDate(r.paymentDate),
        `"${[r.projectCode, r.projectName].filter(Boolean).join(' ').replace(/"/g, '""')}"`,
        `"${(r.customerName || '—').replace(/"/g, '""')}"`,
        String(r.amount),
        r.paymentMode,
        `"${(r.notes || '').replace(/"/g, '""')}"`,
      ]),
    ];
    const blob = new Blob([rows.map((x) => x.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customer-receipts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!projectId || !amount || Number(amount) <= 0) return;
    createMut.mutate();
  };

  const pills: { key: DateRangeKey; label: string }[] = [
    { key: 'ALL', label: 'All dates' },
    { key: 'THIS_MONTH', label: 'This month' },
    { key: 'LAST_MONTH', label: 'Last month' },
    { key: 'FY_26_27', label: 'FY 2026-27' },
    { key: 'FY_25_26', label: 'FY 2025-26' },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-stone-900">Customer receipts</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={!filtered.length}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-stone-700 text-sm font-medium hover:bg-stone-50 disabled:opacity-40"
          >
            <Download className="w-4 h-4" /> Excel
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162C49] shadow-sm"
          >
            <Plus className="w-4 h-4" /> New
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer receipts"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((s) => !s)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          <Filter className="w-4 h-4" /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-white border border-stone-200 text-sm">
          <span className="text-xs font-semibold text-stone-500">Mode:</span>
          {['ALL', 'BANK_TRANSFER', 'UPI', 'CASH', 'CHEQUE'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className={`px-3 py-1 rounded-full text-xs font-medium border ${
                modeFilter === m ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]' : 'bg-white text-stone-600 border-stone-200'
              }`}
            >
              {m === 'ALL' ? 'All modes' : m}
            </button>
          ))}
        </div>
      )}

      {/* Date Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {pills.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setDateRange(p.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              dateRange === p.key
                ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-stone-500">Loading customer receipts...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">
            No customer receipts found. Click "+ New" to record one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50/70 text-[12px] font-medium text-stone-500">
                  <th className="py-3 px-4">Voucher no</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Project</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-3">Mode</th>
                  <th className="py-3 px-4">Narration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-[13px]">
                {filtered.map((r, idx) => {
                  const vno = r.referenceNumber || `CR/26-27/${String(filtered.length - idx).padStart(3, '0')}`;
                  return (
                    <tr key={r.id} className="hover:bg-stone-50/80">
                      <td className="py-3 px-4 font-semibold text-[#1E3A5F] whitespace-nowrap">{vno}</td>
                      <td className="py-3 px-3 text-stone-700 whitespace-nowrap">{fmtDate(r.paymentDate)}</td>
                      <td className="py-3 px-3 text-stone-800 font-medium">
                        {[r.projectCode, r.projectName].filter(Boolean).join(' ')}
                      </td>
                      <td className="py-3 px-3 text-stone-700">{r.customerName || '—'}</td>
                      <td className="py-3 px-3 text-right font-bold tabular-nums text-stone-900">
                        {fmtInr(Number(r.amount || 0))}
                      </td>
                      <td className="py-3 px-3 text-stone-700 whitespace-nowrap">{r.paymentMode}</td>
                      <td className="py-3 px-4 text-stone-500 max-w-[220px] truncate">{r.notes || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-3 border-t border-stone-100 bg-stone-50/60 flex items-center justify-between text-xs">
          <span className="text-stone-600">
            <strong className="text-stone-900">{filtered.length}</strong> entries
          </span>
          <span className="text-stone-600">
            Amount <strong className="text-stone-900 text-sm ml-1">{fmtInr(totalAmount)}</strong>
          </span>
        </div>
      </div>

      {/* New Receipt Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">New customer receipt</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="p-1 text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">Project *</label>
                <select
                  required
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                >
                  <option value="">— Select project —</option>
                  {(projects?.content ?? []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.projectCode} {p.projectName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Voucher no</label>
                <input
                  value={voucherNo}
                  onChange={(e) => setVoucherNo(e.target.value)}
                  placeholder="Auto (e.g. CR/26-27/001)"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Amount (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Mode</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                >
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="UPI">UPI / GPAY</option>
                  <option value="CASH">Cash</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">Narration</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Stage 2 Slab payment"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl border border-stone-200 text-sm font-semibold text-stone-600">
                Cancel
              </button>
              <button type="submit" disabled={createMut.isPending} className="px-5 py-2 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold">
                {createMut.isPending ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
