import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, PackagePlus, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { cmsApi, MaterialBalance } from '../../services/api';

export function InventoryPage() {
  const qc = useQueryClient();
  const { data: materials, isLoading } = useQuery({ queryKey: ['materials'], queryFn: cmsApi.listMaterials });
  const { data: transactions } = useQuery({ queryKey: ['stock-transactions'], queryFn: cmsApi.listStockTransactions });
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: cmsApi.listProjects });

  const projectMap = new Map(projects?.content.map((p) => [p.id, `${p.projectCode} - ${p.projectName}`]) ?? []);

  const [showAddMat, setShowAddMat] = useState(false);
  const [matName, setMatName] = useState('');
  const [matCategory, setMatCategory] = useState('Cement');
  const [matUnit, setMatUnit] = useState('bag');
  const [matMin, setMatMin] = useState('20');
  const [matRate, setMatRate] = useState('400');

  const [moveModal, setMoveModal] = useState<{ type: 'IN' | 'ISSUE'; material: MaterialBalance } | null>(null);
  const [moveQty, setMoveQty] = useState('');
  const [moveProjectId, setMoveProjectId] = useState('');
  const [moveNotes, setMoveNotes] = useState('');
  const [moveError, setMoveError] = useState('');

  const createMatMut = useMutation({
    mutationFn: cmsApi.createMaterial,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['materials'] });
      setShowAddMat(false);
      setMatName('');
    },
  });

  const stockInMut = useMutation({
    mutationFn: cmsApi.stockIn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['materials'] });
      qc.invalidateQueries({ queryKey: ['stock-transactions'] });
      setMoveModal(null);
      setMoveQty('');
      setMoveNotes('');
    },
  });

  const issueMut = useMutation({
    mutationFn: cmsApi.issueToSite,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['materials'] });
      qc.invalidateQueries({ queryKey: ['stock-transactions'] });
      setMoveModal(null);
      setMoveQty('');
      setMoveNotes('');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setMoveError(msg || 'Insufficient stock');
    },
  });

  const handleAddMaterial = (e: FormEvent) => {
    e.preventDefault();
    createMatMut.mutate({
      name: matName,
      category: matCategory,
      unit: matUnit,
      minimumStock: Number(matMin) || 0,
      defaultRate: Number(matRate) || 0,
    });
  };

  const handleMovement = (e: FormEvent) => {
    e.preventDefault();
    if (!moveModal) return;
    setMoveError('');
    if (moveModal.type === 'IN') {
      stockInMut.mutate({
        materialId: moveModal.material.id,
        projectId: moveProjectId || undefined,
        quantity: Number(moveQty),
        notes: moveNotes || undefined,
      } as { materialId: string; projectId?: string; quantity: number; notes?: string });
    } else {
      issueMut.mutate({
        materialId: moveModal.material.id,
        projectId: moveProjectId || undefined,
        quantity: Number(moveQty),
        notes: moveNotes || undefined,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Materials &amp; Inventory Stock</h1>
          <p className="text-sm text-slate-500">Track exact material quantities (bags, kg, tonnes) across warehouse and sites.</p>
        </div>
        <button
          onClick={() => setShowAddMat(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
        >
          <PackagePlus className="w-4 h-4" /> Add Material
        </button>
      </div>

      {/* Mobile Colorful Material Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">Loading...</div>
        ) : !materials?.length ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No materials added yet.</div>
        ) : (
          materials.map((m) => (
            <div key={m.id} className="rounded-2xl bg-gradient-to-br from-[#181614] to-[#2C2621] text-white p-5 shadow-md space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-amber-300">#{m.materialCode} • {m.category}</span>
                  <h3 className="font-bold text-base text-white mt-0.5">{m.name}</h3>
                </div>
                {m.lowStock && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold uppercase shrink-0">Low Stock</span>
                )}
              </div>
              <div className="flex items-baseline justify-between border-y border-white/15 py-2.5">
                <span className="text-xs text-stone-300">Available Stock</span>
                <span className="text-xl font-bold text-amber-400">{m.availableQuantity} {m.unit}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { setMoveError(''); setMoveModal({ type: 'IN', material: m }); }}
                  className="py-2 px-3 rounded-xl bg-emerald-400 text-stone-950 font-bold text-xs inline-flex items-center justify-center gap-1"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" /> Stock In
                </button>
                <button
                  onClick={() => { setMoveError(''); setMoveModal({ type: 'ISSUE', material: m }); }}
                  className="py-2 px-3 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs inline-flex items-center justify-center gap-1"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" /> Issue to Site
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Materials Stock Table */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Material</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Available Stock</th>
              <th className="px-4 py-3">Min Stock</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
            ) : !materials?.length ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No materials added yet.</td></tr>
            ) : (
              materials.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{m.materialCode}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {m.name}
                    {m.lowStock && (
                      <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-700">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{m.category}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{m.availableQuantity} {m.unit}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{m.minimumStock} {m.unit}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => { setMoveError(''); setMoveModal({ type: 'IN', material: m }); }}
                      className="text-xs px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 inline-flex items-center gap-1 font-medium"
                    >
                      <ArrowDownLeft className="w-3 h-3" /> Stock In
                    </button>
                    <button
                      onClick={() => { setMoveError(''); setMoveModal({ type: 'ISSUE', material: m }); }}
                      className="text-xs px-2.5 py-1 rounded bg-amber-50 text-amber-800 hover:bg-amber-100 inline-flex items-center gap-1 font-medium"
                    >
                      <ArrowUpRight className="w-3 h-3" /> Issue to Site
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Recent Stock Transactions */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 font-semibold text-sm text-slate-900">
          Recent Stock Ledger Transactions
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5">Material</th>
              <th className="px-4 py-2.5">Site / Project</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Quantity</th>
              <th className="px-4 py-2.5">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!transactions?.length ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No stock movements yet.</td></tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{tx.createdAt.slice(0, 10)}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{tx.materialName}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-700">
                    {tx.projectId ? (projectMap.get(tx.projectId) ?? tx.projectId) : 'Central Warehouse'}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${tx.transactionType === 'STOCK_IN' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                      {tx.transactionType}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-semibold">{tx.quantity} {tx.unit}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">{tx.notes || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Material Modal */}
      {showAddMat && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleAddMaterial} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Add Material</h2>
              <button type="button" onClick={() => setShowAddMat(false)}><X className="w-4 h-4" /></button>
            </div>
            <input required placeholder="Material Name (e.g. UltraTech Cement 50kg) *" value={matName} onChange={(e) => setMatName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Category (e.g. Cement)" value={matCategory} onChange={(e) => setMatCategory(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
              <input required placeholder="Unit (bag, kg, tonne)" value={matUnit} onChange={(e) => setMatUnit(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Minimum Stock Alert</label>
                <input type="number" value={matMin} onChange={(e) => setMatMin(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Default Rate (₹)</label>
                <input type="number" value={matRate} onChange={(e) => setMatRate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
              </div>
            </div>
            <button type="submit" disabled={createMatMut.isPending} className="w-full py-2.5 rounded-md bg-slate-900 text-white text-sm font-medium">
              Save Material
            </button>
          </form>
        </div>
      )}

      {/* Stock In / Issue Modal */}
      {moveModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleMovement} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">
                {moveModal.type === 'IN' ? 'Stock In' : 'Issue to Site'} — {moveModal.material.name}
              </h2>
              <button type="button" onClick={() => setMoveModal(null)}><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-slate-500">
              Current Balance: <span className="font-semibold text-slate-800">{moveModal.material.availableQuantity} {moveModal.material.unit}</span>
            </p>
            {moveError && <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700">{moveError}</div>}
            <input required type="number" step="0.001" min="0.001" placeholder={`Quantity (${moveModal.material.unit}) *`} value={moveQty} onChange={(e) => setMoveQty(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <select value={moveProjectId} onChange={(e) => setMoveProjectId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
              <option value="">Central Warehouse (General Stock)</option>
              {projects?.content.map((p) => (
                <option key={p.id} value={p.id}>{p.projectCode} - {p.projectName}</option>
              ))}
            </select>
            <input placeholder="Notes (e.g. Supplier bill # / Site purpose)" value={moveNotes} onChange={(e) => setMoveNotes(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-md bg-slate-900 text-white text-sm font-medium">
              {moveModal.type === 'IN' ? 'Add Stock' : 'Issue Material'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
