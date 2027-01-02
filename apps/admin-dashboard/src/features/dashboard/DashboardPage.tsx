import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  FolderKanban,
  Inbox,
  IndianRupee,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { cmsApi } from '../../services/api';

export function DashboardPage() {
  const { user } = useAuth();
  const isAdminOrAccounts =
    user?.roles.some((r) => ['SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT'].includes(r)) ?? false;

  const qc = useQueryClient();
  const { data: enquiries } = useQuery({ queryKey: ['enquiries'], queryFn: cmsApi.listEnquiries, enabled: isAdminOrAccounts });
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: cmsApi.listProjects });
  const { data: customers } = useQuery({ queryKey: ['customers'], queryFn: cmsApi.listCustomers, enabled: isAdminOrAccounts });
  const { data: quotations } = useQuery({ queryKey: ['quotations'], queryFn: cmsApi.listQuotations, enabled: isAdminOrAccounts });
  const { data: reports } = useQuery({ queryKey: ['site-reports'], queryFn: cmsApi.listSiteReports });
  const { data: issues } = useQuery({ queryKey: ['site-issues'], queryFn: cmsApi.listSiteIssues });
  const { data: finance } = useQuery({ queryKey: ['company-finance-summary'], queryFn: cmsApi.getCompanyFinanceSummary, enabled: isAdminOrAccounts });

  const reviewMut = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'approve' | 'return' }) =>
      cmsApi.reviewSiteReport(id, action),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['site-reports'] }),
  });

  const pendingReports = reports?.content.filter((r) => r.status === 'SUBMITTED') ?? [];
  const openIssues = issues?.content.filter((i) => i.status === 'OPEN') ?? [];

  const totalContract = finance?.totalContractValue ?? 0;
  const totalCollected = finance?.totalCollected ?? 0;
  const totalPending = finance?.totalPending ?? 0;
  const totalExpenses = finance?.totalExpenses ?? 0;
  const collectionPct = totalContract > 0 ? Math.min(100, Math.round((totalCollected / totalContract) * 100)) : 0;

  const cards = isAdminOrAccounts
    ? [
        {
          label: 'Customer Enquiries',
          value: enquiries?.totalElements ?? 0,
          icon: Inbox,
          cardBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-orange-900/15',
          iconBg: 'bg-white/20 text-white',
        },
        {
          label: 'Quotations',
          value: quotations?.totalElements ?? 0,
          icon: FileSpreadsheet,
          cardBg: 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-900/15',
          iconBg: 'bg-white/20 text-white',
        },
        {
          label: 'Running Sites',
          value: projects?.totalElements ?? 0,
          icon: FolderKanban,
          cardBg: 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-900/15',
          iconBg: 'bg-white/20 text-white',
        },
        {
          label: 'Reports to Check',
          value: pendingReports.length,
          icon: ClipboardList,
          cardBg: 'bg-gradient-to-br from-purple-600 to-violet-800 text-white shadow-md shadow-purple-900/15',
          iconBg: 'bg-white/20 text-white',
        },
      ]
    : [
        {
          label: 'My Assigned Sites',
          value: projects?.totalElements ?? 0,
          icon: FolderKanban,
          cardBg: 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-900/15',
          iconBg: 'bg-white/20 text-white',
        },
        {
          label: 'Reports to Check',
          value: pendingReports.length,
          icon: ClipboardList,
          cardBg: 'bg-gradient-to-br from-purple-600 to-violet-800 text-white shadow-md shadow-purple-900/15',
          iconBg: 'bg-white/20 text-white',
        },
        {
          label: 'Open Site Issues',
          value: openIssues.length,
          icon: AlertTriangle,
          cardBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-orange-900/15',
          iconBg: 'bg-white/20 text-white',
        },
      ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            {isAdminOrAccounts ? 'Business Overview' : 'Site Operations Overview'}
          </h1>
          <p className="text-sm text-stone-600">
            {isAdminOrAccounts
              ? 'Track your sites, customer payments, and daily expenses in one place.'
              : 'Track your assigned sites, daily site reports (DPR), and open issues.'}
            {openIssues.length > 0 && (
              <span className="ml-3 inline-flex items-center gap-1 text-red-600 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" /> {openIssues.length} Site Issues Open
              </span>
            )}
          </p>
        </div>

        <div className="flex gap-2">
          {isAdminOrAccounts && (
            <Link to="/quotations" className="px-4 py-2 rounded-lg bg-[#181614] text-white text-xs font-semibold hover:bg-stone-800">
              + New Quotation
            </Link>
          )}
          <Link to="/site-reports" className="px-4 py-2 rounded-lg bg-[#B86628] text-white text-xs font-semibold hover:bg-[#9f5620]">
            + Daily Site Report
          </Link>
        </div>
      </div>

      {/* Money Summary Banner — Admin & Accountant only */}
      {isAdminOrAccounts && (
      <div className="rounded-2xl bg-[#181614] text-white p-5 sm:p-6 border border-stone-800 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-amber-500/15 text-amber-400">
              <IndianRupee className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">Money &amp; Payments Summary</h2>
              <p className="text-xs text-stone-400">Total across all running sites</p>
            </div>
          </div>
          <Link to="/finance" className="text-xs font-semibold text-amber-400 hover:underline flex items-center gap-1 shrink-0">
            Full Finance Report <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-xl bg-stone-900/90 border border-stone-800">
            <p className="text-[11px] uppercase tracking-wider text-stone-400">Total Site Value</p>
            <p className="text-lg sm:text-2xl font-bold text-white mt-1">₹{totalContract.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-xl bg-stone-900/90 border border-stone-800">
            <p className="text-[11px] uppercase tracking-wider text-emerald-400">Money Received</p>
            <p className="text-lg sm:text-2xl font-bold text-emerald-400 mt-1">₹{totalCollected.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-xl bg-stone-900/90 border border-stone-800">
            <p className="text-[11px] uppercase tracking-wider text-amber-400">Balance to Collect</p>
            <p className="text-lg sm:text-2xl font-bold text-amber-400 mt-1">₹{totalPending.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-xl bg-stone-900/90 border border-stone-800">
            <p className="text-[11px] uppercase tracking-wider text-rose-400">Total Expenses</p>
            <p className="text-lg sm:text-2xl font-bold text-rose-400 mt-1">₹{totalExpenses.toLocaleString()}</p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs text-stone-400 mb-1.5">
            <span>Customer Payment Received</span>
            <span className="text-amber-400 font-semibold">{collectionPct}% Received</span>
          </div>
          <div className="w-full h-2 rounded-full bg-stone-800 overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${collectionPct}%` }} />
          </div>
        </div>
      </div>
      )}

      {/* 2x2 Mobile / 4-col Desktop Full-Color KPI Cards */}
      <div className={`grid grid-cols-2 ${isAdminOrAccounts ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-3 sm:gap-4`}>
        {cards.map((c) => (
          <div key={c.label} className={`${c.cardBg} p-4 sm:p-5 rounded-2xl flex items-center justify-between gap-2 transition-transform hover:-translate-y-0.5`}>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold text-white/85 uppercase tracking-wider truncate">{c.label}</p>
              <p className="text-2xl sm:text-3xl font-bold text-white mt-1">{c.value}</p>
            </div>
            <span className={`p-2.5 sm:p-3 rounded-xl shrink-0 backdrop-blur-xs ${c.iconBg}`}>
              <c.icon className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Daily Site Reports Waiting */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-purple-700 to-indigo-800 text-white flex items-center justify-between gap-2">
            <h2 className="font-semibold text-sm truncate">Daily Site Reports</h2>
            <Link to="/site-reports" className="text-xs font-semibold text-amber-300 hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-stone-100">
            {pendingReports.length === 0 ? (
              <div className="p-7 text-center text-sm text-stone-500 flex flex-col items-center gap-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                No pending reports. Everything is checked!
              </div>
            ) : (
              pendingReports.slice(0, 5).map((r) => (
                <div key={r.id} className="p-4 flex items-center justify-between gap-4 hover:bg-stone-50">
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-stone-500">{r.reportDate} • {r.workforceCount} Workers</p>
                    <p className="text-sm font-medium text-stone-900 truncate mt-0.5">{r.workSummary}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => reviewMut.mutate({ id: r.id, action: 'approve' })}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => reviewMut.mutate({ id: r.id, action: 'return' })}
                      className="px-2.5 py-1 rounded bg-amber-600 text-white text-xs font-medium hover:bg-amber-700"
                    >
                      Send Back
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {isAdminOrAccounts ? (
          /* New Customer Enquiries */
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-amber-600 to-orange-700 text-white flex items-center justify-between gap-2">
              <h2 className="font-semibold text-sm truncate">New Customer Enquiries</h2>
              <Link to="/enquiries" className="text-xs font-semibold text-white/95 hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap">
                Open <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-stone-100">
              {!enquiries?.content.length ? (
                <div className="p-7 text-center text-sm text-stone-500">No customer enquiries yet.</div>
              ) : (
                enquiries.content.slice(0, 5).map((e) => (
                  <div key={e.id} className="p-4 flex items-center justify-between gap-3 hover:bg-stone-50">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center shrink-0">
                        {e.fullName.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-stone-900 truncate">{e.fullName}</p>
                        <p className="text-xs text-stone-500 truncate">{e.phone} • {e.location || 'India'}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-[#B86628] border border-amber-200 shrink-0">
                      {e.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* My Assigned Sites (for Project Manager / Site Engineer) */
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between gap-2">
              <h2 className="font-semibold text-sm truncate">My Assigned Sites</h2>
              <Link to="/projects" className="text-xs font-semibold text-white/95 hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap">
                Open <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-stone-100">
              {!projects?.content.length ? (
                <div className="p-7 text-center text-sm text-stone-500">No sites assigned to you yet.</div>
              ) : (
                projects.content.slice(0, 6).map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between gap-3 hover:bg-stone-50">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-stone-500">{p.projectCode}</p>
                      <p className="text-sm font-semibold text-stone-900 truncate mt-0.5">{p.projectName}</p>
                      <p className="text-xs text-stone-500 truncate">{p.city || 'Site location'}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      {p.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Open projects — Financial Table (Admin & Accountant only) */}
      {isAdminOrAccounts && (
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-stone-100 flex items-center justify-between gap-2">
          <h2 className="font-bold text-base text-stone-900">Open projects</h2>
          <Link to="/sites" className="text-xs font-semibold text-[#B86628] hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap">
            Manage Sites <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {!finance?.sites.length ? (
          <div className="p-7 text-center text-sm text-stone-500">
            No running sites yet. Add a site from the Sites menu.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-stone-100 text-[12px] font-medium text-stone-500 bg-stone-50/50">
                  <th className="py-3 px-4 sm:px-5">Project</th>
                  <th className="py-3 px-3">Client</th>
                  <th className="py-3 px-3 text-right">Contract</th>
                  <th className="py-3 px-3 text-right">Received</th>
                  <th className="py-3 px-3 text-right">Cost so far</th>
                  <th className="py-3 px-3 text-right">Received − cost</th>
                  <th className="py-3 px-4 sm:px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-[13px]">
                {finance.sites.map((s) => {
                  const meta = projects?.content.find((p) => p.id === s.projectId);
                  const clientName = meta?.customerId
                    ? customers?.content.find((c) => c.id === meta.customerId)?.name
                    : undefined;
                  const contract = Number(s.contractValue || 0);
                  const received = Number(s.totalPaidByCustomer || 0);
                  const cost = Number(s.totalExpenses || 0);
                  const net = received - cost;
                  const pct = contract > 0 ? Math.min(100, (received / contract) * 100) : 0;
                  const subParts = [meta?.projectCode, meta?.city].filter(Boolean);
                  const fmtInr = (v: number) =>
                    v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

                  return (
                    <tr key={s.projectId} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3.5 px-4 sm:px-5 align-top">
                        <Link to="/sites" className="font-bold text-stone-900 hover:text-[#B86628] uppercase tracking-tight block">
                          {s.projectName}
                        </Link>
                        {subParts.length > 0 && (
                          <span className="text-[11px] text-stone-500 mt-0.5 block">
                            {subParts.join(' · ')}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 align-top text-stone-700 font-medium">
                        {clientName || '—'}
                      </td>
                      <td className="py-3.5 px-3 align-top text-right tabular-nums">
                        {contract > 0 ? (
                          <div className="inline-flex flex-col items-end min-w-[110px]">
                            <span className="font-medium text-stone-900">₹{fmtInr(contract)}</span>
                            <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden mt-1.5">
                              <div
                                className="h-full bg-sky-500 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-stone-400 mt-0.5">{pct.toFixed(1)}%</span>
                          </div>
                        ) : (
                          <span className="text-stone-400 text-xs">not set</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 align-top text-right tabular-nums text-stone-800">
                        ₹{fmtInr(received)}
                      </td>
                      <td className="py-3.5 px-3 align-top text-right tabular-nums text-stone-800">
                        ₹{fmtInr(cost)}
                      </td>
                      <td className={`py-3.5 px-3 align-top text-right tabular-nums font-bold ${net < 0 ? 'text-rose-600' : 'text-stone-900'}`}>
                        {net < 0 ? `-₹${fmtInr(Math.abs(net))}` : `₹${fmtInr(net)}`}
                      </td>
                      <td className="py-3.5 px-4 sm:px-5 align-top text-right">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {meta?.status || 'Open'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
