import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { IndianRupee, Receipt, Wallet, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { cmsApi, Project } from '../../services/api';

interface Props {
  project: Project;
  onClose: () => void;
}

const EXPENSE_CATEGORIES = [
  { value: 'MATERIALS', label: 'Materials (Cement, Steel, Sand, etc.)' },
  { value: 'SALARY', label: 'Salary / Labour Wages' },
  { value: 'CONTRACTOR', label: 'Contractor Payment' },
  { value: 'TRANSPORT', label: 'Transport & Fuel' },
  { value: 'EQUIPMENT', label: 'Equipment Rental' },
  { value: 'OTHER', label: 'Other Site Expense' },
];

export function SiteFinanceModal({ project, onClose }: Props) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'payments' | 'expenses'>('payments');

  // Payment form state
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // Expense form state
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));
  const [expCategory, setExpCategory] = useState('MATERIALS');
  const [expDesc, setExpDesc] = useState('');
  const [expPayee, setExpPayee] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expMethod, setExpMethod] = useState('CASH');

  const { data: summary } = useQuery({
    queryKey: ['site-finance-summary', project.id],
    queryFn: () => cmsApi.getSiteFinanceSummary(project.id),
  });

  const { data: payments } = useQuery({
    queryKey: ['site-payments', project.id],
    queryFn: () => cmsApi.listSitePayments(project.id),
  });

  const { data: expenses } = useQuery({
    queryKey: ['site-expenses', project.id],
    queryFn: () => cmsApi.listSiteExpenses(project.id),
  });

  const addPaymentMut = useMutation({
    mutationFn: (payload: { paymentDate: string; amount: number; paymentMethod: string; referenceNumber?: string; notes?: string }) =>
      cmsApi.recordSitePayment(project.id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['site-finance-summary', project.id] });
      qc.invalidateQueries({ queryKey: ['site-payments', project.id] });
      setPayAmount('');
      setPayRef('');
      setPayNotes('');
    },
  });

  const addExpenseMut = useMutation({
    mutationFn: (payload: { expenseDate: string; category: string; description: string; payeeName?: string; amount: number; paymentMethod?: string }) =>
      cmsApi.recordSiteExpense(project.id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['site-finance-summary', project.id] });
      qc.invalidateQueries({ queryKey: ['site-expenses', project.id] });
      setExpDesc('');
      setExpPayee('');
      setExpAmount('');
    },
  });

  const handlePayment = (e: FormEvent) => {
    e.preventDefault();
    addPaymentMut.mutate({
      paymentDate: payDate,
      amount: Number(payAmount),
      paymentMethod: payMethod,
      referenceNumber: payRef || undefined,
      notes: payNotes || undefined,
    });
  };

  const handleExpense = (e: FormEvent) => {
    e.preventDefault();
    addExpenseMut.mutate({
      expenseDate: expDate,
      category: expCategory,
      description: expDesc,
      payeeName: expPayee || undefined,
      amount: Number(expAmount),
      paymentMethod: expMethod,
    });
  };

  const categoryEntries = Object.entries(summary?.expensesByCategory ?? {});

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-mono text-slate-500">{project.projectCode}</span>
            <h2 className="text-xl font-bold text-slate-900">{project.projectName} — Payments &amp; Expenses</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Full Amount</p>
            <p className="text-lg font-bold text-slate-900 mt-1">
              ₹{(summary?.contractValue ?? project.contractValue).toLocaleString()}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-[11px] font-semibold uppercase text-emerald-700">Paid by Customer</p>
            <p className="text-lg font-bold text-emerald-800 mt-1">
              ₹{(summary?.totalPaidByCustomer ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <p className="text-[11px] font-semibold uppercase text-amber-700">Balance Pending</p>
            <p className="text-lg font-bold text-amber-800 mt-1">
              ₹{(summary?.balancePending ?? project.contractValue).toLocaleString()}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
            <p className="text-[11px] font-semibold uppercase text-rose-700">Total Site Expenses</p>
            <p className="text-lg font-bold text-rose-800 mt-1">
              ₹{(summary?.totalExpenses ?? 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Category Breakdown Pills */}
        {categoryEntries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categoryEntries.map(([cat, amt]) => (
              <span key={cat} className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                {cat}: ₹{amt.toLocaleString()}
              </span>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="grid grid-cols-2 sm:flex gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap ${
              tab === 'payments' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Wallet className="w-4 h-4 shrink-0" /> Payments ({payments?.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setTab('expenses')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap ${
              tab === 'expenses' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Receipt className="w-4 h-4 shrink-0" /> Expenses ({expenses?.length ?? 0})
          </button>
        </div>

        {tab === 'payments' ? (
          <div className="space-y-4">
            <form onSubmit={handlePayment} className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Date *</label>
                <input type="date" required value={payDate} onChange={(e) => setPayDate(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Method</label>
                <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white">
                  <option value="UPI">UPI</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CASH">Cash</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Amount (₹) *</label>
                <input type="number" required min="1" step="0.01" placeholder="e.g. 500000" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Ref / Notes</label>
                <input placeholder="UTR / Cheque #" value={payRef} onChange={(e) => setPayRef(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white" />
              </div>
              <button type="submit" disabled={addPaymentMut.isPending} className="col-span-2 sm:col-span-1 py-2 px-4 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700">
                + Record Payment
              </button>
            </form>

            {/* Mobile Payment History Cards */}
            <div className="sm:hidden space-y-2">
              {!payments?.length ? (
                <p className="text-center text-xs text-slate-500 py-4 border border-slate-200 rounded-xl">No payments recorded yet.</p>
              ) : (
                payments.map((p) => (
                  <div key={p.id} className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-emerald-700 text-sm">₹{p.amount.toLocaleString()}</p>
                      <p className="text-[11px] text-slate-500">{p.paymentDate} • {p.paymentMethod}</p>
                    </div>
                    <span className="text-xs text-slate-600 truncate max-w-[120px]">{p.referenceNumber || p.notes || '-'}</span>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Payment History Table */}
            <div className="hidden sm:block border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!payments?.length ? (
                    <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-500">No payments recorded yet.</td></tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-2.5 font-mono text-xs">{p.paymentDate}</td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-700">₹{p.amount.toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-xs">{p.paymentMethod}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-600">{p.referenceNumber || p.notes || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleExpense} className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Date *</label>
                  <input type="date" required value={expDate} onChange={(e) => setExpDate(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Amount (₹) *</label>
                  <input type="number" required min="1" step="0.01" placeholder="e.g. 25000" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Category *</label>
                  <select value={expCategory} onChange={(e) => setExpCategory(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white">
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Details / Description *</label>
                  <input required placeholder="e.g. 50 bags cement / Mason salary" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Vendor / Worker Name</label>
                  <input placeholder="e.g. Murugan / Sri Traders" value={expPayee} onChange={(e) => setExpPayee(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white" />
                </div>
                <div className="flex gap-2">
                  <select value={expMethod} onChange={(e) => setExpMethod(e.target.value)} className="px-2.5 py-1.5 border border-slate-300 rounded text-xs sm:text-sm bg-white">
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank</option>
                  </select>
                  <button type="submit" disabled={addExpenseMut.isPending} className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800">
                    <IndianRupee className="w-3.5 h-3.5" /> Add Expense
                  </button>
                </div>
              </div>
            </form>

            {/* Mobile Expense History Cards */}
            <div className="sm:hidden space-y-2">
              {!expenses?.length ? (
                <p className="text-center text-xs text-slate-500 py-4 border border-slate-200 rounded-xl">No expenses recorded yet.</p>
              ) : (
                expenses.map((ex) => (
                  <div key={ex.id} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold">{ex.category}</span>
                      <span className="font-semibold text-rose-700 text-sm">₹{ex.amount.toLocaleString()}</span>
                    </div>
                    <p className="text-xs font-medium text-slate-900">{ex.description}</p>
                    <p className="text-[11px] text-slate-500">{ex.expenseDate} {ex.payeeName ? `• ${ex.payeeName}` : ''}</p>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Expense History Table */}
            <div className="hidden sm:block border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5">Payee</th>
                    <th className="px-4 py-2.5">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!expenses?.length ? (
                    <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No expenses recorded yet.</td></tr>
                  ) : (
                    expenses.map((ex) => (
                      <tr key={ex.id}>
                        <td className="px-4 py-2.5 font-mono text-xs">{ex.expenseDate}</td>
                        <td className="px-4 py-2.5"><span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-medium">{ex.category}</span></td>
                        <td className="px-4 py-2.5 text-slate-900">{ex.description}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-600">{ex.payeeName || '-'}</td>
                        <td className="px-4 py-2.5 font-semibold text-rose-700">₹{ex.amount.toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
