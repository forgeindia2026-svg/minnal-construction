import { useQuery } from '@tanstack/react-query';
import { Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cmsApi } from '../../services/api';

export function ErpReportPage({ reportKey }: { reportKey: string }) {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['erp-report', reportKey],
    queryFn: () => cmsApi.getErpReport(reportKey),
  });

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = data?.rows ?? [];
    if (!q) return rows;
    return rows.filter((r) => r.some((cell) => cell.toLowerCase().includes(q)));
  }, [data, search]);

  const exportCsv = () => {
    if (!data) return;
    const csvRows = [
      data.columns.map((c) => `"${c.replace(/"/g, '""')}"`).join(','),
      ...filteredRows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportKey.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">{data?.title ?? reportKey.replace(/_/g, ' ')}</h1>
          <p className="text-sm text-stone-500">{data?.subtitle ?? 'Live financial and operational report'}</p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!filteredRows.length}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#181614] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-40"
        >
          <Download className="w-4 h-4 text-amber-400" /> Excel / CSV
        </button>
      </div>

      {data?.summary && data.summary.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {data.summary.map((s) => (
            <div key={s.label} className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
              <div className="text-[11px] font-bold uppercase text-stone-500">{s.label}</div>
              <div className="text-xl font-bold text-stone-900 mt-1">{s.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter report rows..."
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-stone-500">Generating report...</div>
        ) : filteredRows.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">No data available for this report yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50/60 text-[12px] font-semibold text-stone-500">
                  {(data?.columns ?? []).map((col) => (
                    <th key={col} className="py-3 px-4">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-[13px]">
                {filteredRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/80">
                    {row.map((cell, ci) => (
                      <td key={ci} className={`py-3 px-4 ${ci === 0 ? 'font-semibold text-stone-900' : 'text-stone-700'}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
