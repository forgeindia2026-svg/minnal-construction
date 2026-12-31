import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Copy, Plus, Save, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cmsApi } from '../../services/api';

interface BillLine {
  item: string;
  description: string;
  unit: string;
  qty: string;
  rate: string;
  discount: string;
  taxPct: string;
}

const emptyLine = (): BillLine => ({
  item: '',
  description: '',
  unit: '',
  qty: '1',
  rate: '0',
  discount: '0',
  taxPct: '0',
});

export function NewClientBillPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [billNo, setBillNo] = useState('');
  const [billDate, setBillDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cashCredit, setCashCredit] = useState('CREDIT');
  const [projectId, setProjectId] = useState('');
  const [clientName, setClientName] = useState('');
  const [forStage, setForStage] = useState('');
  const [notes, setNotes] = useState('');
  const [otherCharges, setOtherCharges] = useState('');
  const [deduction, setDeduction] = useState('');
  const [roundOff, setRoundOff] = useState('');
  const [lines, setLines] = useState<BillLine[]>([]);

  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: cmsApi.listProjects });
  const { data: customers } = useQuery({ queryKey: ['customers'], queryFn: cmsApi.listCustomers });
  const { data: existingBills } = useQuery({
    queryKey: ['accounting-entries', 'CLIENT_BILL'],
    queryFn: () => cmsApi.listAccountingEntries('CLIENT_BILL'),
  });

  const handleProjectChange = (pid: string) => {
    setProjectId(pid);
    const proj = projects?.content.find((p) => p.id === pid);
    if (proj?.customerId && !clientName.trim()) {
      const cust = customers?.content.find((c) => c.id === proj.customerId);
      if (cust?.name) setClientName(cust.name);
    }
  };

  const lineCalc = (l: BillLine) => {
    const q = Number(l.qty) || 0;
    const r = Number(l.rate) || 0;
    const d = Number(l.discount) || 0;
    const t = Number(l.taxPct) || 0;
    const base = Math.max(0, q * r - d);
    const tax = (base * t) / 100;
    return { base, tax, total: base + tax };
  };

  const totals = useMemo(() => {
    let subTotal = 0;
    let taxTotal = 0;
    for (const l of lines) {
      const c = lineCalc(l);
      subTotal += c.base;
      taxTotal += c.tax;
    }
    const oc = Number(otherCharges) || 0;
    const ded = Number(deduction) || 0;
    const ro = Number(roundOff) || 0;
    const netTotal = Math.max(0, subTotal + taxTotal + oc - ded + ro);
    return { subTotal, taxTotal, netTotal };
  }, [lines, otherCharges, deduction, roundOff]);

  const updateLine = (idx: number, patch: Partial<BillLine>) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  const saveMut = useMutation({
    mutationFn: async () => {
      const nextNum = String((existingBills?.length ?? 0) + 1).padStart(3, '0');
      const finalBillNo = billNo.trim() || `CB/26-27/${nextNum}`;
      const lineSummary = lines
        .filter((l) => l.item.trim() || Number(l.rate) > 0)
        .map((l) => `${l.item || 'Item'} (${l.qty} ${l.unit || 'nos'} x ₹${l.rate})`)
        .join('; ');
      const fullNotes = [
        forStage.trim() ? `Stage: ${forStage.trim()}` : '',
        notes.trim(),
        lineSummary ? `Items: ${lineSummary}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      return cmsApi.createAccountingEntry({
        projectId: projectId || undefined,
        entryType: 'CLIENT_BILL',
        partyName: clientName.trim(),
        referenceNo: finalBillNo,
        entryDate: billDate,
        amount: totals.netTotal > 0 ? totals.netTotal : 1,
        paymentMode: cashCredit,
        status: cashCredit === 'CASH' ? 'PAID' : 'OPEN',
        notes: fullNotes || undefined,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounting-entries', 'CLIENT_BILL'] });
      navigate('/client-bills');
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;
    saveMut.mutate();
  };

  const fmt = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/client-bills')}
            className="p-2 rounded-xl hover:bg-stone-200/70 text-stone-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-stone-900">New client bill</h1>
        </div>
        <button
          type="submit"
          disabled={saveMut.isPending}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162C49] shadow-sm disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {saveMut.isPending ? 'Saving...' : 'Save'}
        </button>
      </div>

      {/* Main Details Card */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Bill No</label>
            <input
              value={billNo}
              onChange={(e) => setBillNo(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
            />
            <span className="text-[11px] text-stone-400 mt-1 block">Left empty: the next number is given on save</span>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Date *</label>
            <input
              type="date"
              required
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Cash / Credit *</label>
            <select
              value={cashCredit}
              onChange={(e) => setCashCredit(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
            >
              <option value="CREDIT">CREDIT</option>
              <option value="CASH">CASH</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Project</label>
            <select
              value={projectId}
              onChange={(e) => handleProjectChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
            >
              <option value="">Type to search / select...</option>
              {(projects?.content ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectName} ({p.projectCode})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Client *</label>
            <input
              required
              list="client-suggestions"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Type to search..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
            />
            <datalist id="client-suggestions">
              {(customers?.content ?? []).map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">For stage</label>
            <input
              value={forStage}
              onChange={(e) => setForStage(e.target.value)}
              placeholder="Type to search..."
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Other charges</label>
            <input
              type="number"
              step="0.01"
              value={otherCharges}
              onChange={(e) => setOtherCharges(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Deduction</label>
            <input
              type="number"
              step="0.01"
              value={deduction}
              onChange={(e) => setDeduction(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Round off</label>
            <input
              type="number"
              step="0.01"
              value={roundOff}
              onChange={(e) => setRoundOff(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Items Card */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-stone-100 flex items-center justify-between">
          <h2 className="font-bold text-base text-stone-900">Items</h2>
          <button
            type="button"
            onClick={() => setLines((prev) => [...prev, emptyLine()])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-800 hover:bg-stone-50"
          >
            <Plus className="w-3.5 h-3.5" /> Add line
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50/70 text-[12px] font-medium text-stone-500">
                <th className="py-2.5 px-3 w-10">#</th>
                <th className="py-2.5 px-2 min-w-[150px]">Item</th>
                <th className="py-2.5 px-2 min-w-[160px]">Description</th>
                <th className="py-2.5 px-2 w-24">Unit</th>
                <th className="py-2.5 px-2 w-20 text-right">Qty</th>
                <th className="py-2.5 px-2 w-28 text-right">Rate</th>
                <th className="py-2.5 px-2 w-24 text-right">Discount</th>
                <th className="py-2.5 px-2 w-20 text-right">Tax %</th>
                <th className="py-2.5 px-2 w-28 text-right">Amount</th>
                <th className="py-2.5 px-2 w-28 text-right">Total</th>
                <th className="py-2.5 px-3 w-20 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-[13px]">
              {lines.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-4 px-4 text-stone-400 text-sm">
                    No lines yet
                  </td>
                </tr>
              ) : (
                lines.map((l, idx) => {
                  const c = lineCalc(l);
                  return (
                    <tr key={idx}>
                      <td className="py-2 px-3 text-stone-500">{idx + 1}</td>
                      <td className="py-2 px-2">
                        <input
                          value={l.item}
                          onChange={(e) => updateLine(idx, { item: e.target.value })}
                          placeholder="Item / Work"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          value={l.description}
                          onChange={(e) => updateLine(idx, { description: e.target.value })}
                          placeholder="Description"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          value={l.unit}
                          onChange={(e) => updateLine(idx, { unit: e.target.value })}
                          placeholder="Sq.ft"
                          className="w-full px-2 py-1.5 rounded-lg border border-stone-200 text-xs"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          step="0.01"
                          value={l.qty}
                          onChange={(e) => updateLine(idx, { qty: e.target.value })}
                          className="w-full px-2 py-1.5 rounded-lg border border-stone-200 text-xs text-right"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          step="0.01"
                          value={l.rate}
                          onChange={(e) => updateLine(idx, { rate: e.target.value })}
                          className="w-full px-2 py-1.5 rounded-lg border border-stone-200 text-xs text-right"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          step="0.01"
                          value={l.discount}
                          onChange={(e) => updateLine(idx, { discount: e.target.value })}
                          className="w-full px-2 py-1.5 rounded-lg border border-stone-200 text-xs text-right"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          step="0.01"
                          value={l.taxPct}
                          onChange={(e) => updateLine(idx, { taxPct: e.target.value })}
                          className="w-full px-2 py-1.5 rounded-lg border border-stone-200 text-xs text-right"
                        />
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-stone-700">{fmt(c.base)}</td>
                      <td className="py-2 px-2 text-right tabular-nums font-semibold text-stone-900">{fmt(c.total)}</td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setLines((prev) => [...prev, { ...l }])}
                          className="p-1 text-stone-500 hover:text-stone-900"
                          title="Duplicate line"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1 text-rose-500 hover:text-rose-700 ml-1"
                          title="Remove line"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={() => setLines((prev) => [...prev, emptyLine()])}
          className="w-full py-3 border-t border-stone-100 text-sm font-semibold text-stone-700 hover:bg-stone-50 flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add line
        </button>
      </div>

      {/* Bottom Summary Card */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm flex justify-end">
        <div className="flex items-center gap-8 text-right">
          <div>
            <div className="text-xs text-stone-500">Sub total</div>
            <div className="text-base font-medium text-stone-900 tabular-nums mt-0.5">{fmt(totals.subTotal)}</div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Tax</div>
            <div className="text-base font-medium text-stone-900 tabular-nums mt-0.5">{fmt(totals.taxTotal)}</div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Net total</div>
            <div className="text-xl font-bold text-[#1E3A5F] tabular-nums mt-0.5">{fmt(totals.netTotal)}</div>
          </div>
        </div>
      </div>

      {saveMut.isError && (
        <p className="text-xs text-rose-600 text-right">{(saveMut.error as Error).message}</p>
      )}
    </form>
  );
}
