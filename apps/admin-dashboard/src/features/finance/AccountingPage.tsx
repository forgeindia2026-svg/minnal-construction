import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, CheckCircle2, Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cmsApi } from '../../services/api';

export type AccountingMode =
  | 'PURCHASE_BILL'
  | 'CLIENT_BILL'
  | 'CUSTOMER_RECEIPT'
  | 'SUPPLIER_PAYMENT'
  | 'EXPENSE'
  | 'OTHER_INCOME';

interface ModeConfig {
  title: string;
  subtitle: string;
  addLabel: string;
  partyLabel: string;
  partyPlaceholder: string;
  refLabel: string;
  refPlaceholder: string;
  showStatus: boolean;
  requireProject: boolean;
}

const MODE_CONFIG: Record<AccountingMode, ModeConfig> = {
  PURCHASE_BILL: {
    title: 'Purchase bills',
    subtitle: 'Vendor & material purchase bills across your sites.',
    addLabel: 'New purchase bill',
    partyLabel: 'Supplier / Vendor *',
    partyPlaceholder: 'e.g., Sri Murugan Steels',
    refLabel: 'Bill No',
    refPlaceholder: 'e.g., INV-2026-041',
    showStatus: true,
    requireProject: false,
  },
  CLIENT_BILL: {
    title: 'Client bills',
    subtitle: 'RA bills & invoices raised to clients.',
    addLabel: 'New client bill',
    partyLabel: 'Client Name *',
    partyPlaceholder: 'e.g., Madhu Army',
    refLabel: 'Bill / Invoice No',
    refPlaceholder: 'e.g., RA-04',
    showStatus: true,
    requireProject: false,
  },
  CUSTOMER_RECEIPT: {
    title: 'Customer receipts',
    subtitle: 'Payments received from clients across all projects.',
    addLabel: 'New customer receipt',
    partyLabel: 'Reference / Notes',
    partyPlaceholder: 'e.g., Stage 2 Slab payment',
    refLabel: 'Receipt / UTR No',
    refPlaceholder: 'e.g., UTR928371',
    showStatus: false,
    requireProject: true,
  },
  SUPPLIER_PAYMENT: {
    title: 'Supplier payments',
    subtitle: 'Payments made to material suppliers & vendors.',
    addLabel: 'New supplier payment',
    partyLabel: 'Supplier Name *',
    partyPlaceholder: 'e.g., Ultratech Traders',
    refLabel: 'Voucher / UTR No',
    refPlaceholder: 'e.g., PAY-108',
    showStatus: false,
    requireProject: false,
  },
  EXPENSE: {
    title: 'Expenses',
    subtitle: 'Site, travel, food & operational expenses.',
    addLabel: 'New expense',
    partyLabel: 'Description *',
    partyPlaceholder: 'e.g., Site visit lunch / Diesel / JCB rent',
    refLabel: 'Paid To',
    refPlaceholder: 'e.g., Hotel / Petrol Bunk / Velu',
    showStatus: false,
    requireProject: false,
  },
  OTHER_INCOME: {
    title: 'Other income',
    subtitle: 'Miscellaneous income such as scrap sales, rent, or rebates.',
    addLabel: 'New other income',
    partyLabel: 'Income Source *',
    partyPlaceholder: 'e.g., Steel Scrap Sale',
    refLabel: 'Receipt No',
    refPlaceholder: 'e.g., INC-012',
    showStatus: false,
    requireProject: false,
  },
};

export function AccountingPage({ mode }: { mode: AccountingMode }) {
  const cfg = MODE_CONFIG[mode];
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [projectId, setProjectId] = useState('');
  const [manualProject, setManualProject] = useState('');
  const [partyName, setPartyName] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('BANK_TRANSFER');
  const [category, setCategory] = useState('MATERIAL');
  const [customCategory, setCustomCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [billFile, setBillFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: cmsApi.listProjects });

  const isReceipt = mode === 'CUSTOMER_RECEIPT';
  const isExpense = mode === 'EXPENSE';

  const { data: entries, isLoading: loadingEntries } = useQuery({
    queryKey: ['accounting-entries', mode],
    queryFn: () => cmsApi.listAccountingEntries(mode),
    enabled: !isReceipt,
  });

  const { data: receipts, isLoading: loadingReceipts } = useQuery({
    queryKey: ['company-customer-receipts'],
    queryFn: cmsApi.listAllCustomerReceipts,
    enabled: isReceipt,
  });

  const { data: expenses, isLoading: loadingExpenses } = useQuery({
    queryKey: ['company-expenses'],
    queryFn: cmsApi.listAllExpenses,
    enabled: isExpense,
  });

  const createMut = useMutation({
    mutationFn: async () => {
      const amt = Number(amount);
      let attachmentUrl: string | undefined;
      if (billFile) {
        attachmentUrl = await cmsApi.uploadBillAttachment(billFile);
      }
      if (isReceipt) {
        if (!projectId) throw new Error('Please select a project');
        return cmsApi.recordSitePayment(projectId, {
          paymentDate: entryDate,
          amount: amt,
          paymentMethod: paymentMode,
          referenceNumber: referenceNo || undefined,
          notes: partyName || notes || undefined,
        });
      }
      if (isExpense) {
        const resolvedCat =
          category === 'OTHER' && customCategory.trim()
            ? customCategory.trim().toUpperCase()
            : category;
        if (projectId) {
          return cmsApi.recordSiteExpense(projectId, {
            expenseDate: entryDate,
            category: resolvedCat,
            description: partyName,
            payeeName: referenceNo || undefined,
            amount: amt,
            paymentMethod: paymentMode,
            attachmentUrl,
          });
        }
        const visitNote = manualProject.trim() ? `Site/Visit: ${manualProject.trim()}` : 'General / Site Visit';
        return cmsApi.createAccountingEntry({
          entryType: 'EXPENSE',
          partyName,
          referenceNo: referenceNo || resolvedCat,
          entryDate,
          amount: amt,
          paymentMode,
          status: 'PAID',
          notes: `${visitNote} | Category: ${resolvedCat}`,
          attachmentUrl,
        });
      }
      const customProjNote = !projectId && manualProject.trim() ? `Project: ${manualProject.trim()}` : '';
      const combinedNotes = [customProjNote, notes.trim()].filter(Boolean).join(' | ');
      return cmsApi.createAccountingEntry({
        projectId: projectId || undefined,
        entryType: mode,
        partyName,
        referenceNo: referenceNo || undefined,
        entryDate,
        amount: amt,
        paymentMode,
        status: cfg.showStatus ? 'OPEN' : 'PAID',
        notes: combinedNotes || undefined,
        attachmentUrl,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounting-entries', mode] });
      qc.invalidateQueries({ queryKey: ['company-customer-receipts'] });
      qc.invalidateQueries({ queryKey: ['company-expenses'] });
      qc.invalidateQueries({ queryKey: ['company-finance-summary'] });
      setShowAdd(false);
      setProjectId('');
      setManualProject('');
      setPartyName('');
      setReferenceNo('');
      setAmount('');
      setNotes('');
      setCustomCategory('');
      setBillFile(null);
    },
  });

  const markPaidMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => cmsApi.updateAccountingStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['accounting-entries', mode] }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => cmsApi.deleteAccountingEntry(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['accounting-entries', mode] }),
  });

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (isReceipt) {
      return (receipts ?? [])
        .map((r) => ({
          id: r.id,
          date: r.paymentDate,
          ref: r.referenceNumber || '—',
          party: r.notes || 'Customer Receipt',
          project: r.projectName,
          projectCode: r.projectCode,
          mode: r.paymentMode,
          amount: Number(r.amount || 0),
          status: 'RECEIVED',
          attachmentUrl: undefined as string | undefined,
          deletable: false,
        }))
        .filter((x) => !q || `${x.party} ${x.project} ${x.ref}`.toLowerCase().includes(q));
    }
    if (isExpense) {
      const siteRows = (expenses ?? []).map((ex) => ({
        id: ex.id,
        date: ex.expenseDate,
        ref: ex.paidTo || ex.category,
        party: ex.description,
        project: ex.projectName,
        projectCode: ex.projectCode,
        mode: ex.paymentMode,
        amount: Number(ex.amount || 0),
        status: ex.category,
        attachmentUrl: ex.attachmentUrl,
        deletable: false,
      }));
      const generalRows = (entries ?? []).map((e) => ({
        id: e.id,
        date: e.entryDate,
        ref: e.referenceNo || '—',
        party: e.partyName,
        project: e.projectName || 'General / Site Visit',
        projectCode: e.projectCode,
        mode: e.paymentMode || '—',
        amount: Number(e.amount || 0),
        status: e.notes?.includes('Category:') ? e.notes.split('Category:')[1].trim() : 'GENERAL',
        attachmentUrl: e.attachmentUrl,
        deletable: true,
      }));
      return [...generalRows, ...siteRows]
        .sort((a, b) => b.date.localeCompare(a.date))
        .filter((x) => !q || `${x.party} ${x.project} ${x.ref} ${x.status}`.toLowerCase().includes(q));
    }
    return (entries ?? [])
      .map((e) => ({
        id: e.id,
        date: e.entryDate,
        ref: e.referenceNo || '—',
        party: e.partyName,
        project: e.projectName,
        projectCode: e.projectCode,
        mode: e.paymentMode || '—',
        amount: Number(e.amount || 0),
        status: e.status,
        attachmentUrl: e.attachmentUrl,
        deletable: true,
      }))
      .filter((x) => !q || `${x.party} ${x.project} ${x.ref}`.toLowerCase().includes(q));
  }, [entries, receipts, expenses, isReceipt, isExpense, search]);

  const totalAmount = rows.reduce((sum, r) => sum + r.amount, 0);
  const isLoading = loadingEntries || loadingReceipts || loadingExpenses;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    if (!isReceipt && !partyName.trim()) return;
    createMut.mutate();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">{cfg.title}</h1>
          <p className="text-sm text-stone-500">{cfg.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => (mode === 'CLIENT_BILL' ? navigate('/client-bills/new') : setShowAdd(true))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#181614] text-white text-sm font-semibold hover:bg-stone-800 shadow-sm"
        >
          <Plus className="w-4 h-4 text-amber-400" /> {cfg.addLabel}
        </button>
      </div>

      {/* Search + Total bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by party, project, or bill no..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        </div>
        <div className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-sm">
          <span className="text-stone-500 mr-2">Total ({rows.length}):</span>
          <span className="font-bold text-stone-900">
            ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-stone-500">Loading {cfg.title.toLowerCase()}...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">
            No {cfg.title.toLowerCase()} recorded yet. Click "{cfg.addLabel}" to add one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50/60 text-[12px] font-semibold text-stone-500">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-3">{cfg.refLabel}</th>
                  <th className="py-3 px-3">Party / Details</th>
                  <th className="py-3 px-3">Project</th>
                  <th className="py-3 px-3">Mode</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-[13px]">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50/80">
                    <td className="py-3 px-4 text-stone-600 whitespace-nowrap">{r.date}</td>
                    <td className="py-3 px-3 font-mono text-xs text-stone-700">{r.ref}</td>
                    <td className="py-3 px-3 font-semibold text-stone-900">{r.party}</td>
                    <td className="py-3 px-3 text-stone-600">
                      {r.project}
                      {r.projectCode ? <span className="text-[11px] text-stone-400 ml-1">({r.projectCode})</span> : null}
                    </td>
                    <td className="py-3 px-3 text-xs text-stone-500">{r.mode}</td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums text-stone-900">
                      ₹{r.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            r.status === 'PAID' || r.status === 'RECEIVED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {r.status}
                        </span>
                        {r.attachmentUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewUrl(r.attachmentUrl!)}
                            title="View Bill Photo"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                          >
                            <Eye className="w-3.5 h-3.5 text-amber-600" /> Bill
                          </button>
                        )}
                        {r.deletable && cfg.showStatus && r.status !== 'PAID' && (
                          <button
                            type="button"
                            onClick={() => markPaidMut.mutate({ id: r.id, status: 'PAID' })}
                            title="Mark Paid"
                            className="p-1 rounded-md text-emerald-700 hover:bg-emerald-50"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {r.deletable && (
                          <button
                            type="button"
                            onClick={() => deleteMut.mutate(r.id)}
                            title="Delete"
                            className="p-1 rounded-md text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">{cfg.addLabel}</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="p-1 rounded-lg text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Project {cfg.requireProject ? '*' : '(Optional — Select or Type Manually)'}
                </label>
                {cfg.requireProject ? (
                  <select
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                  >
                    <option value="">— Select project —</option>
                    {(projects?.content ?? []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.projectName} ({p.projectCode})
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input
                      list="accounting-project-options"
                      value={manualProject}
                      onChange={(e) => {
                        const val = e.target.value;
                        setManualProject(val);
                        const match = (projects?.content ?? []).find(
                          (p) => `${p.projectName} (${p.projectCode})` === val || p.projectName === val
                        );
                        setProjectId(match ? match.id : '');
                      }}
                      placeholder="Select existing project or type manually (e.g. General / Office)"
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                    />
                    <datalist id="accounting-project-options">
                      <option value="General / Office" />
                      {(projects?.content ?? []).map((p) => (
                        <option key={p.id} value={`${p.projectName} (${p.projectCode})`} />
                      ))}
                    </datalist>
                  </>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">{cfg.partyLabel}</label>
                <input
                  required={!isReceipt}
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  placeholder={cfg.partyPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">{cfg.refLabel}</label>
                <input
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder={cfg.refPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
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
                  placeholder="0.00"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Payment Mode</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                >
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="CHEQUE">Cheque</option>
                  <option value="CREDIT">Credit</option>
                </select>
              </div>

              {isExpense && (
                <>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Expense Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                    >
                      <option value="MATERIAL">Material</option>
                      <option value="LABOUR">Labour</option>
                      <option value="FOOD_TEA">Food &amp; Tea / Refreshments</option>
                      <option value="TRAVEL_FUEL">Petrol / Travel / Site Visit</option>
                      <option value="EQUIPMENT">Equipment / Rent</option>
                      <option value="TRANSPORT">Transport / Freight</option>
                      <option value="OFFICE">Office / Printing / Misc</option>
                      <option value="OTHER">Other (Specify)</option>
                    </select>
                  </div>
                  {category === 'OTHER' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-stone-600 mb-1">Specify Other Expense *</label>
                      <input
                        required
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        placeholder="e.g., Site visit lunch, Toll gate, Xerox..."
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                      />
                    </div>
                  )}
                </>
              )}

              {!isReceipt && !isExpense && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    {mode === 'PURCHASE_BILL' ? 'Items / Material Details' : 'Notes'}
                  </label>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={mode === 'PURCHASE_BILL' ? 'e.g., 100 Bags Cement + 1.5 Ton TMT Steel' : 'Optional remarks...'}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
              )}

              {!isReceipt && (
                <div className="sm:col-span-2 p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-amber-600" /> Bill / Receipt Photo (Optional)
                    </label>
                    {billFile && (
                      <button
                        type="button"
                        onClick={() => setBillFile(null)}
                        className="text-[11px] font-semibold text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) => setBillFile(e.target.files?.[0] ?? null)}
                    className="w-full text-xs text-stone-600 file:mr-2.5 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-stone-900 file:text-white"
                  />
                  {billFile && billFile.type.startsWith('image/') && (
                    <img
                      src={URL.createObjectURL(billFile)}
                      alt="Bill preview"
                      className="w-24 h-20 object-cover rounded-lg border border-stone-200"
                    />
                  )}
                </div>
              )}
            </div>

            {createMut.isError && (
              <p className="text-xs text-rose-600">{(createMut.error as Error).message}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-sm font-semibold text-stone-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMut.isPending}
                className="px-5 py-2 rounded-xl bg-[#181614] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50"
              >
                {createMut.isPending ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Bill / Receipt Photo Viewer Modal */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setPreviewUrl(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 space-y-3 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="text-sm font-bold text-stone-900">Bill / Receipt Proof</h3>
              <button type="button" onClick={() => setPreviewUrl(null)} className="p-1 rounded-lg hover:bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            {previewUrl.toLowerCase().endsWith('.pdf') ? (
              <iframe src={previewUrl} title="Bill PDF" className="w-full h-[70vh] rounded-xl border border-stone-200" />
            ) : (
              <img src={previewUrl} alt="Bill Proof" className="w-full max-h-[75vh] object-contain rounded-xl bg-stone-50" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
