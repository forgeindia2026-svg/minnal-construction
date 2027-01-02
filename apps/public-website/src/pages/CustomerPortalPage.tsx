import {
  Building2,
  Calendar,
  IndianRupee,
  Layers,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CustomerPortalData, publicApi } from '../services/api';

export function CustomerPortalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tokenParam = searchParams.get('token');

  const [phone, setPhone] = useState('');
  const [portal, setPortal] = useState<CustomerPortalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    if (!tokenParam) return;
    setLoading(true);
    setError('');
    publicApi
      .getPortalByToken(tokenParam)
      .then((data) => setPortal(data))
      .catch(() => setError('This client portal link is invalid or expired. Try logging in with your Site Code & Mobile Number.'))
      .finally(() => setLoading(false));
  }, [tokenParam]);

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await publicApi.lookupPortal(phone.trim());
      setPortal(data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not find a matching site. Please check your Mobile Number.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const resetPortal = () => {
    setPortal(null);
    setError('');
    if (tokenParam) {
      searchParams.delete('token');
      setSearchParams(searchParams);
    }
  };

  return (
    <div className="bg-[#FAF7F0] min-h-[80vh] py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {!portal ? (
          <div className="max-w-lg mx-auto bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
            <div className="bg-[#181614] text-white p-7 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-400 flex items-center justify-center mx-auto">
                <Building2 className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Customer Progress Portal</h1>
              <p className="text-xs sm:text-sm text-stone-300">
                Track your home construction stage progress, daily site photos, and payment history live.
              </p>
            </div>

            <form onSubmit={handleLookup} className="p-6 sm:p-8 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
                  Registered Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B86628]/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#181614] text-amber-300 font-bold text-sm hover:bg-stone-800 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Search className="w-4 h-4" />
                {loading ? 'Loading Site Progress...' : 'View Live Site Progress'}
              </button>

              <p className="text-[11px] text-center text-stone-500 flex items-center justify-center gap-1.5 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified access • Enter the mobile number registered with Minnal Constructions.
              </p>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Hero Banner + Overall Progress Ring Card (Royal Navy & Sky Blue Theme) */}
            <div className="rounded-3xl overflow-hidden border border-blue-100 bg-white shadow-sm">
              <div className="relative bg-gradient-to-r from-[#0F254A] via-[#173B75] to-[#1E4E9A] text-white px-6 py-7 sm:px-8">
                <img
                  src="/images/hero-villa.jpg"
                  alt={portal.projectName}
                  className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
                />
                <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 font-mono text-xs font-bold">
                        {portal.projectCode}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-400/20 border border-sky-300/40 text-sky-100 text-xs font-bold">
                        {portal.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold mt-2 tracking-tight">{portal.projectName}</h1>
                    <p className="text-sm text-blue-100 mt-1 flex flex-wrap items-center gap-3">
                      <span>Track Your Project Progress in Real-Time • Client: <strong className="text-white">{portal.customerName}</strong></span>
                      {portal.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-300" /> {portal.city}
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    onClick={resetPortal}
                    className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white self-start backdrop-blur-xs"
                  >
                    Check Another Site
                  </button>
                </div>
              </div>

              {/* Overall Progress Circular Ring + Project Status */}
              {(() => {
                const completedCount = portal.stages.filter((s) => s.progressPercent === 100).length;
                const totalStages = portal.stages.length || 8;
                const pct = portal.overallProgressPercent || 0;
                const r = 38;
                const circ = 2 * Math.PI * r;
                const offset = circ - (pct / 100) * circ;
                return (
                  <div className="p-5 sm:p-6 bg-gradient-to-r from-white via-white to-sky-50/70 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="flex items-center gap-5">
                      <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                          <circle cx="48" cy="48" r={r} stroke="#E2E8F0" strokeWidth="9" fill="none" />
                          <circle
                            cx="48"
                            cy="48"
                            r={r}
                            stroke="#2563EB"
                            strokeWidth="9"
                            strokeLinecap="round"
                            fill="none"
                            strokeDasharray={circ}
                            strokeDashoffset={offset}
                          />
                        </svg>
                        <span className="absolute text-xl font-extrabold text-[#0F254A]">{pct}%</span>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-[#0F254A]">Overall Progress</div>
                        <p className="text-sm text-slate-600 mt-0.5">
                          <strong>{completedCount}</strong> of <strong>{totalStages}</strong> Stages Completed
                        </p>
                        <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-semibold">
                          Live Site Tracking
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-sky-50/80 border border-blue-100">
                      <div>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Project Status</div>
                        <div className="inline-block mt-1 px-4 py-1 rounded-full bg-[#0F254A] text-amber-300 font-bold text-sm">
                          {portal.status.replace('_', ' ')}
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5">Your Dream Home is on Track!</p>
                      </div>
                      <div className="text-right hidden sm:block">
                        <div className="text-xs text-slate-500">Contract Value</div>
                        <div className="text-lg font-extrabold text-[#0F254A]">
                          ₹{Number(portal.contractValue || 0).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Horizontal 1..8 Stepper */}
            {portal.stages.length > 0 && (
              <div className="bg-white rounded-2xl border border-blue-100 p-4 sm:p-5 shadow-xs overflow-x-auto">
                <div className="min-w-[680px] flex items-start justify-between gap-2 relative">
                  <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200" />
                  {portal.stages.map((st) => {
                    const isDone = st.progressPercent === 100;
                    const isActive = st.progressPercent > 0 && st.progressPercent < 100;
                    return (
                      <div key={st.id} className="relative z-10 flex flex-col items-center text-center flex-1 px-1">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : isActive
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white border-slate-300 text-slate-600'
                          }`}
                        >
                          {isDone ? '✓' : st.stageOrder}
                        </div>
                        <span className="text-[11px] font-medium text-slate-700 mt-1.5 line-clamp-2 leading-tight">
                          {st.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 8 Stage Photo Cards (4x2 Grid) */}
            <div>
              <h2 className="text-lg font-bold text-[#0F254A] mb-3 flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-600" /> Construction Stages
              </h2>
              {!portal.stages.length ? (
                <div className="bg-white rounded-2xl border border-blue-100 p-8 text-center text-sm text-slate-500">
                  Stages will appear here once scheduled.
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {portal.stages.map((st) => {
                    const isDone = st.progressPercent === 100;
                    const isActive = st.progressPercent > 0 && st.progressPercent < 100;
                    const badgeColors = [
                      'bg-blue-600',
                      'bg-indigo-600',
                      'bg-emerald-600',
                      'bg-amber-500',
                      'bg-teal-600',
                      'bg-violet-600',
                      'bg-green-600',
                      'bg-orange-500',
                    ];
                    const badgeColor = badgeColors[(st.stageOrder - 1) % badgeColors.length];
                    const stageImg = `/images/stages/stage-${((st.stageOrder - 1) % 8) + 1}.jpg`;
                    return (
                      <div
                        key={st.id}
                        className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden hover:shadow-md transition-shadow flex flex-col"
                      >
                        <div className="relative h-24 sm:h-32 bg-slate-100">
                          <img
                            src={stageImg}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/images/hero-villa.jpg';
                            }}
                            alt={st.name}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute top-2.5 left-2.5 w-7 h-7 rounded-lg ${badgeColor} text-white font-bold text-xs flex items-center justify-center shadow`}
                          >
                            {st.stageOrder}
                          </span>
                        </div>
                        <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2">
                          <div className="font-bold text-xs sm:text-sm text-[#0F254A] leading-snug">{st.name}</div>
                          <div>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isDone
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : isActive
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {isDone ? 'Completed' : isActive ? 'In Progress' : 'Upcoming'}
                              </span>
                              <span className="font-extrabold text-[#0F254A]">{st.progressPercent}%</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isDone ? 'bg-emerald-500' : 'bg-blue-600'}`}
                                style={{ width: `${st.progressPercent}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Payment Summary */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <div className="bg-white rounded-xl sm:rounded-2xl border border-blue-100 border-t-4 border-t-[#0F254A] p-3 sm:p-5 shadow-xs min-w-0">
                <div className="text-[10px] sm:text-xs font-bold uppercase text-slate-500 truncate">Contract Value</div>
                <div className="text-sm sm:text-2xl font-bold text-[#0F254A] mt-1 truncate">
                  ₹{Number(portal.contractValue || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="bg-white rounded-xl sm:rounded-2xl border border-blue-100 border-t-4 border-t-emerald-600 p-3 sm:p-5 shadow-xs min-w-0">
                <div className="text-[10px] sm:text-xs font-bold uppercase text-emerald-700 truncate">Paid So Far</div>
                <div className="text-sm sm:text-2xl font-bold text-emerald-700 mt-1 truncate">
                  ₹{Number(portal.totalPaidByCustomer || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="bg-white rounded-xl sm:rounded-2xl border border-blue-100 border-t-4 border-t-amber-500 p-3 sm:p-5 shadow-xs min-w-0">
                <div className="text-[10px] sm:text-xs font-bold uppercase text-amber-700 truncate">Pending</div>
                <div className="text-sm sm:text-2xl font-bold text-[#B86628] mt-1 truncate">
                  ₹{Number(portal.balancePending || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">

              {/* Payment History */}
              <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
                <div className="px-5 py-4 bg-[#181614] text-white flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-emerald-400" />
                  <h2 className="font-semibold text-sm">Payment History</h2>
                </div>
                <div className="divide-y divide-stone-100">
                  {!portal.payments.length ? (
                    <p className="text-sm text-stone-500 text-center py-8">No payments recorded yet.</p>
                  ) : (
                    portal.payments.map((pay) => (
                      <div key={pay.id} className="p-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-stone-900">
                            ₹{Number(pay.amount || 0).toLocaleString('en-IN')}
                          </div>
                          <div className="text-xs text-stone-500">
                            {pay.paymentDate} • {pay.paymentMethod}
                            {pay.referenceNumber ? ` (${pay.referenceNumber})` : ''}
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                          Received
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Daily Site Work Updates & Photos */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 bg-[#0B2559] text-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-sky-300" />
                  <h2 className="font-semibold text-sm">Daily Site Work Updates &amp; Photos</h2>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-white text-slate-800 text-xs font-medium border border-sky-200"
                  />
                  {dateFilter && (
                    <button
                      type="button"
                      onClick={() => setDateFilter('')}
                      className="text-xs font-semibold text-sky-300 hover:underline"
                    >
                      All Days
                    </button>
                  )}
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {(() => {
                  const list = dateFilter
                    ? portal.dailyUpdates.filter((u) => u.reportDate === dateFilter)
                    : portal.dailyUpdates;
                  if (!list.length) {
                    return (
                      <p className="text-sm text-slate-500 text-center py-8 px-4">
                        {dateFilter
                          ? `No approved site updates on ${dateFilter}.`
                          : 'Verified daily site updates and progress photos will appear here once approved.'}
                      </p>
                    );
                  }
                  return list.map((upd) => (
                    <div key={upd.id} className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#0B2559] bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                            {upd.reportDate}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            Verified Update
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {upd.workforceCount} Workers{upd.weather ? ` • ${upd.weather}` : ''}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed">{upd.workSummary}</p>
                      {upd.photos.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                          {upd.photos.map((ph) => {
                            const url = publicApi.getPortalPhotoUrl(ph.id);
                            return (
                              <button
                                key={ph.id}
                                type="button"
                                onClick={() => setLightboxUrl(url)}
                                className="group relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-100"
                              >
                                <img
                                  src={url}
                                  alt={ph.caption || ph.fileName}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Photo Lightbox */}
      {lightboxUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full bg-black rounded-2xl overflow-hidden">
            <button
              onClick={() => setLightboxUrl(null)}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={lightboxUrl} alt="Site progress" className="w-full max-h-[85vh] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
