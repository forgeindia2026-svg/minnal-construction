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
import { cmsApi } from '../../services/api';

export function DashboardPage() {
  const qc = useQueryClient();
  const { data: enquiries } = useQuery({ queryKey: ['enquiries'], queryFn: cmsApi.listEnquiries });
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: cmsApi.listProjects });
  const { data: quotations } = useQuery({ queryKey: ['quotations'], queryFn: cmsApi.listQuotations });
  const { data: reports } = useQuery({ queryKey: ['site-reports'], queryFn: cmsApi.listSiteReports });
  const { data: issues } = useQuery({ queryKey: ['site-issues'], queryFn: cmsApi.listSiteIssues });
  const { data: finance } = useQuery({ queryKey: ['company-finance-summary'], queryFn: cmsApi.getCompanyFinanceSummary });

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

  const cards = [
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
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Business Overview</h1>
          <p className="text-sm text-stone-600">
            Track your sites, customer payments, and daily expenses in one place.
            {openIssues.length > 0 && (
              <span className="ml-3 inline-flex items-center gap-1 text-red-600 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" /> {openIssues.length} Site Issues Open
              </span>
            )}
          </p>
        </div>

        <div className="flex gap-2">
          <Link to="/quotations" className="px-4 py-2 rounded-lg bg-[#181614] text-white text-xs font-semibold hover:bg-stone-800">
            + New Quotation
          </Link>
          <Link to="/site-reports" className="px-4 py-2 rounded-lg bg-[#B86628] text-white text-xs font-semibold hover:bg-[#9f5620]">
            + Daily Site Report
          </Link>
        </div>
      </div>

      {/* Money Summary Banner */}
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

      {/* 2x2 Mobile / 4-col Desktop Full-Color KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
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

        {/* New Customer Enquiries */}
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
      </div>

      {/* Running Sites — Money & Status */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-emerald-700 to-teal-800 text-white flex items-center justify-between gap-2">
          <h2 className="font-semibold text-sm truncate">Running Sites — Payments &amp; Expenses</h2>
          <Link to="/sites" className="text-xs font-semibold text-amber-300 hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap">
            Manage Sites <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="divide-y divide-stone-100">
          {!finance?.sites.length ? (
            <div className="p-7 text-center text-sm text-stone-500">
              No running sites yet. Add a site from the Sites menu.
            </div>
          ) : (
            finance.sites.slice(0, 5).map((s) => (
              <Link
                key={s.projectId}
                to="/sites"
                className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-stone-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-bold text-stone-900">{s.projectName}</p>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Full Amount: <span className="font-semibold text-stone-800">₹{s.contractValue.toLocaleString()}</span>
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs w-full lg:w-auto">
                  <div className="px-2.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80">
                    <div className="text-[10px] uppercase font-bold text-emerald-700">Paid</div>
                    <div className="font-bold text-emerald-900 truncate">₹{s.totalPaidByCustomer.toLocaleString()}</div>
                  </div>
                  <div className="px-2.5 py-2 rounded-xl bg-amber-50 border border-amber-200/80">
                    <div className="text-[10px] uppercase font-bold text-amber-700">Balance</div>
                    <div className="font-bold text-amber-900 truncate">₹{s.balancePending.toLocaleString()}</div>
                  </div>
                  <div className="px-2.5 py-2 rounded-xl bg-rose-50 border border-rose-200/80">
                    <div className="text-[10px] uppercase font-bold text-rose-700">Spent</div>
                    <div className="font-bold text-rose-900 truncate">₹{s.totalExpenses.toLocaleString()}</div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
