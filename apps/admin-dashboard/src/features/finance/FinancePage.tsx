import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { cmsApi } from '../../services/api';

export function FinancePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['company-finance-summary'],
    queryFn: cmsApi.getCompanyFinanceSummary,
  });

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Project Code', 'Site / Project Name', 'Contract Value', 'Paid by Customer', 'Balance Pending', 'Total Expenses'],
      ...data.sites.map((s) => [
        s.projectCode,
        `"${s.projectName.replace(/"/g, '""')}"`,
        String(s.contractValue),
        String(s.totalPaidByCustomer),
        String(s.balancePending),
        String(s.totalExpenses),
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `site-finance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Company Finance Overview</h1>
          <p className="text-sm text-slate-500">All-sites receivables, customer collections, and site expenses.</p>
        </div>
        <button
          onClick={exportCsv}
          disabled={!data?.sites.length}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-40"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Contract Value</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">₹{(data?.totalContractValue ?? 0).toLocaleString()}</p>
        </div>
        <div className="bg-emerald-50 p-5 rounded-xl border border-emerald-200">
          <p className="text-xs font-semibold uppercase text-emerald-700">Total Collected</p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">₹{(data?.totalCollected ?? 0).toLocaleString()}</p>
        </div>
        <div className="bg-amber-50 p-5 rounded-xl border border-amber-200">
          <p className="text-xs font-semibold uppercase text-amber-700">Total Pending Balance</p>
          <p className="text-2xl font-bold text-amber-800 mt-1">₹{(data?.totalPending ?? 0).toLocaleString()}</p>
        </div>
        <div className="bg-rose-50 p-5 rounded-xl border border-rose-200">
          <p className="text-xs font-semibold uppercase text-rose-700">Total Site Expenses</p>
          <p className="text-2xl font-bold text-rose-800 mt-1">₹{(data?.totalExpenses ?? 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Mobile Site Finance Cards */}
      <div className="md:hidden space-y-3">
        {!data?.sites.length ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No sites yet.</div>
        ) : (
          data.sites.map((s) => (
            <div key={s.projectId} className="rounded-2xl bg-gradient-to-br from-[#181614] to-[#2C2621] text-white p-5 shadow-md space-y-3">
              <div>
                <span className="font-mono text-xs text-amber-300">#{s.projectCode}</span>
                <h3 className="font-bold text-base text-white">{s.projectName}</h3>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-white/10">
                  <span className="block text-stone-300">Full Amount</span>
                  <span className="font-bold text-white">₹{s.contractValue.toLocaleString()}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-500/20">
                  <span className="block text-emerald-200">Paid</span>
                  <span className="font-bold text-emerald-300">₹{s.totalPaidByCustomer.toLocaleString()}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-500/20">
                  <span className="block text-amber-200">Pending</span>
                  <span className="font-bold text-amber-300">₹{s.balancePending.toLocaleString()}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-rose-500/20">
                  <span className="block text-rose-200">Expenses</span>
                  <span className="font-bold text-rose-300">₹{s.totalExpenses.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Finance Table */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Site / Project</th>
              <th className="px-4 py-3 text-right">Full Amount</th>
              <th className="px-4 py-3 text-right">Paid</th>
              <th className="px-4 py-3 text-right">Balance Pending</th>
              <th className="px-4 py-3 text-right">Site Expenses</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
            ) : !data?.sites.length ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No sites yet.</td></tr>
            ) : (
              data.sites.map((s) => (
                <tr key={s.projectId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{s.projectCode}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{s.projectName}</td>
                  <td className="px-4 py-3 text-right">₹{s.contractValue.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-medium text-emerald-700">₹{s.totalPaidByCustomer.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-medium text-amber-700">₹{s.balancePending.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-medium text-rose-700">₹{s.totalExpenses.toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
