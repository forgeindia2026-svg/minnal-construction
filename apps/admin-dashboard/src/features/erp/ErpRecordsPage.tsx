import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { cmsApi } from '../../services/api';

export type ErpRecordType =
  | 'WAGE_SHEET'
  | 'SUBCONTRACT_LABOUR'
  | 'WORKER'
  | 'SUPPLIER'
  | 'ITEM_WORK_TYPE'
  | 'ITEM_CATEGORY'
  | 'BANK_ACCOUNT'
  | 'HEAD_CATEGORY'
  | 'DOC_NUMBER'
  | 'COMPANY_DETAILS';

const CONFIG: Record<
  ErpRecordType,
  {
    title: string;
    subtitle: string;
    addLabel: string;
    titleLabel: string;
    codeLabel: string;
    subtitleLabel: string;
    amountLabel?: string;
    showProject?: boolean;
  }
> = {
  WAGE_SHEET: {
    title: 'Wage sheets',
    subtitle: 'Weekly & daily labour wage sheets across sites.',
    addLabel: 'New wage sheet',
    titleLabel: 'Worker / Gang Name *',
    codeLabel: 'Sheet No',
    subtitleLabel: 'Work Role / Days Worked',
    amountLabel: 'Total Wage (₹)',
    showProject: true,
  },
  SUBCONTRACT_LABOUR: {
    title: 'Subcontract labour',
    subtitle: 'Subcontractor bills & labour work packages.',
    addLabel: 'New subcontract entry',
    titleLabel: 'Contractor Name *',
    codeLabel: 'Work Order No',
    subtitleLabel: 'Work Scope (e.g., Plastering / Tile)',
    amountLabel: 'Bill Amount (₹)',
    showProject: true,
  },
  WORKER: {
    title: 'Workers',
    subtitle: 'Mason, helper, bar bender & carpenter directory.',
    addLabel: 'Add worker',
    titleLabel: 'Worker Name *',
    codeLabel: 'Phone / ID',
    subtitleLabel: 'Work Role / Skill (e.g., Mason, Helper)',
    amountLabel: 'Daily Rate (₹)',
    showProject: true,
  },
  SUPPLIER: {
    title: 'Suppliers',
    subtitle: 'Material vendors, traders & hardware suppliers.',
    addLabel: 'Add supplier',
    titleLabel: 'Supplier / Company Name *',
    codeLabel: 'GSTIN / Phone',
    subtitleLabel: 'Materials Supplied / City',
  },
  ITEM_WORK_TYPE: {
    title: 'Items & work types',
    subtitle: 'Standard BOQ materials & construction work types.',
    addLabel: 'Add item / work type',
    titleLabel: 'Item / Work Name *',
    codeLabel: 'Unit (e.g., Sq.ft / Bag)',
    subtitleLabel: 'Category / Description',
    amountLabel: 'Standard Rate (₹)',
  },
  ITEM_CATEGORY: {
    title: 'Item categories',
    subtitle: 'Material & work classification groups.',
    addLabel: 'Add category',
    titleLabel: 'Category Name *',
    codeLabel: 'Code',
    subtitleLabel: 'Description',
  },
  BANK_ACCOUNT: {
    title: 'Bank accounts',
    subtitle: 'Company bank accounts for receipts & payments.',
    addLabel: 'Add bank account',
    titleLabel: 'Bank & Account Name *',
    codeLabel: 'Account Number',
    subtitleLabel: 'IFSC & Branch',
    amountLabel: 'Current Balance (₹)',
  },
  HEAD_CATEGORY: {
    title: 'Expense & income heads',
    subtitle: 'Accounting ledger heads for expenses & other income.',
    addLabel: 'Add head',
    titleLabel: 'Head Name *',
    codeLabel: 'Type (EXPENSE / INCOME)',
    subtitleLabel: 'Group / Notes',
  },
  DOC_NUMBER: {
    title: 'Document numbers',
    subtitle: 'Numbering prefixes for Bills, Receipts, and Projects.',
    addLabel: 'Add numbering series',
    titleLabel: 'Document Type *',
    codeLabel: 'Prefix (e.g., MC/26-27/)',
    subtitleLabel: 'Next Number (e.g., 001)',
  },
  COMPANY_DETAILS: {
    title: 'Company details',
    subtitle: 'Legal name, GSTIN, address & bank details for invoices.',
    addLabel: 'Update / Add detail',
    titleLabel: 'Field / Company Name *',
    codeLabel: 'GSTIN / PAN',
    subtitleLabel: 'Address / Contact',
  },
};

export function ErpRecordsPage({ type }: { type: ErpRecordType }) {
  const cfg = CONFIG[type];
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [amount, setAmount] = useState('');
  const [recordDate, setRecordDate] = useState(() => new Date().toISOString().slice(0, 10));

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: cmsApi.listProjects,
    enabled: !!cfg.showProject,
  });

  const { data: records, isLoading } = useQuery({
    queryKey: ['erp-records', type],
    queryFn: () => cmsApi.listErpRecords(type),
  });

  const createMut = useMutation({
    mutationFn: () =>
      cmsApi.createErpRecord({
        projectId: projectId || undefined,
        recordType: type,
        title,
        code: code || undefined,
        subtitle: subtitle || undefined,
        amount: amount ? Number(amount) : 0,
        recordDate,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['erp-records', type] });
      setShowAdd(false);
      setTitle('');
      setCode('');
      setSubtitle('');
      setAmount('');
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => cmsApi.deleteErpRecord(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['erp-records', type] }),
  });

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (records ?? []).filter(
      (r) => !q || `${r.title} ${r.code ?? ''} ${r.subtitle ?? ''} ${r.projectName}`.toLowerCase().includes(q)
    );
  }, [records, search]);

  const totalAmount = rows.reduce((s, r) => s + Number(r.amount || 0), 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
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
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#181614] text-white text-sm font-semibold hover:bg-stone-800 shadow-sm"
        >
          <Plus className="w-4 h-4 text-amber-400" /> {cfg.addLabel}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${cfg.title.toLowerCase()}...`}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
          />
        </div>
        {cfg.amountLabel && (
          <div className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-sm">
            <span className="text-stone-500 mr-2">Total ({rows.length}):</span>
            <span className="font-bold text-stone-900">₹{totalAmount.toLocaleString('en-IN')}</span>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-stone-500">Loading...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">
            No {cfg.title.toLowerCase()} yet. Click "{cfg.addLabel}" to add one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50/60 text-[12px] font-semibold text-stone-500">
                  <th className="py-3 px-4">{cfg.codeLabel}</th>
                  <th className="py-3 px-3">{cfg.titleLabel.replace(' *', '')}</th>
                  <th className="py-3 px-3">{cfg.subtitleLabel}</th>
                  {cfg.showProject && <th className="py-3 px-3">Project</th>}
                  {cfg.amountLabel && <th className="py-3 px-3 text-right">{cfg.amountLabel}</th>}
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-[13px]">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50/80">
                    <td className="py-3 px-4 font-mono text-xs text-stone-600">{r.code || '—'}</td>
                    <td className="py-3 px-3 font-semibold text-stone-900">{r.title}</td>
                    <td className="py-3 px-3 text-stone-600">{r.subtitle || '—'}</td>
                    {cfg.showProject && <td className="py-3 px-3 text-stone-600">{r.projectName}</td>}
                    {cfg.amountLabel && (
                      <td className="py-3 px-3 text-right font-bold tabular-nums text-stone-900">
                        ₹{Number(r.amount || 0).toLocaleString('en-IN')}
                      </td>
                    )}
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteMut.mutate(r.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">{cfg.addLabel}</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="p-1 text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {cfg.showProject && (
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Project *</label>
                <select
                  required
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white"
                >
                  <option value="">-- Select Project --</option>
                  {(projects?.content ?? []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.projectName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">{cfg.titleLabel}</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">{cfg.codeLabel}</label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
              {cfg.amountLabel ? (
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">{cfg.amountLabel}</label>
                  <input
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Date</label>
                  <input
                    type="date"
                    value={recordDate}
                    onChange={(e) => setRecordDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">{cfg.subtitleLabel}</label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>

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
                className="px-5 py-2 rounded-xl bg-[#181614] text-white text-sm font-semibold hover:bg-stone-800"
              >
                {createMut.isPending ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
