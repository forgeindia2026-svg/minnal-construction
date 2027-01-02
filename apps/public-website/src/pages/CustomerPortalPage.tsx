import {
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  Hammer,
  Home,
  IndianRupee,
  KeyRound,
  Layers,
  MapPin,
  Paintbrush,
  Phone,
  Search,
  ShieldCheck,
  X,
  Zap,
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
            {/* Site Overview Banner */}
            <div className="rounded-3xl bg-[#181614] text-white p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-mono text-xs font-bold">
                      {portal.projectCode}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                      {portal.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold mt-2">{portal.projectName}</h1>
                  <p className="text-sm text-stone-300 mt-1 flex flex-wrap items-center gap-3">
                    <span>Client: <strong className="text-white">{portal.customerName}</strong></span>
                    {portal.city && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" /> {portal.city}
                      </span>
                    )}
                  </p>
                </div>

                <button
                  onClick={resetPortal}
                  className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-xs font-semibold text-stone-200 self-start"
                >
                  Check Another Site
                </button>
              </div>

              {/* Overall Progress Bar */}
              <div className="pt-3 border-t border-stone-800 space-y-2">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-stone-300 font-medium">Overall Construction Progress</span>
                  <span className="text-amber-400 font-bold">{portal.overallProgressPercent}% Completed</span>
                </div>
                <div className="w-full h-3 rounded-full bg-stone-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all"
                    style={{ width: `${portal.overallProgressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-stone-800 p-5 shadow-xs">
                <div className="text-xs font-bold uppercase text-stone-500">Total Contract Value</div>
                <div className="text-2xl font-bold text-stone-900 mt-1">
                  ₹{Number(portal.contractValue || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-emerald-600 p-5 shadow-xs">
                <div className="text-xs font-bold uppercase text-emerald-700">Paid So Far</div>
                <div className="text-2xl font-bold text-emerald-700 mt-1">
                  ₹{Number(portal.totalPaidByCustomer || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-amber-500 p-5 shadow-xs">
                <div className="text-xs font-bold uppercase text-amber-700">Balance Pending</div>
                <div className="text-2xl font-bold text-[#B86628] mt-1">
                  ₹{Number(portal.balancePending || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Construction Stages */}
              <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
                <div className="px-5 py-4 bg-[#181614] text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  <h2 className="font-semibold text-sm">Construction Stages</h2>
                </div>
                <div className="p-5">
                  {!portal.stages.length ? (
                    <p className="text-sm text-stone-500 text-center py-4">Stages will appear here once scheduled.</p>
                  ) : (
                    <div className="relative space-y-3">
                      {portal.stages.map((st, idx) => {
                        const isDone = st.progressPercent === 100;
                        const isActive = st.progressPercent > 0 && st.progressPercent < 100;
                        const stageIcons = [Compass, Layers, Building2, Home, Hammer, Zap, Paintbrush, KeyRound];
                        const StageIcon = stageIcons[(st.stageOrder - 1) % stageIcons.length] ?? Layers;
                        return (
                          <div key={st.id} className="relative flex items-start gap-3.5 p-3 rounded-xl border border-stone-100 bg-stone-50/50 hover:bg-amber-50/30 transition-colors">
                            {idx < portal.stages.length - 1 && (
                              <div className={`absolute left-[29px] top-12 bottom-[-14px] w-0.5 ${isDone ? 'bg-emerald-300' : 'bg-stone-200'}`} />
                            )}
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                                isDone
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                  : isActive
                                  ? 'bg-amber-50 border-amber-200 text-[#B86628]'
                                  : 'bg-white border-stone-200 text-stone-500'
                              }`}
                            >
                              {isDone ? <CheckCircle2 className="w-5 h-5" /> : <StageIcon className="w-5 h-5" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-sm text-stone-900 truncate">
                                  {st.stageOrder}. {st.name}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                    isDone
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : isActive
                                      ? 'bg-amber-100 text-[#B86628]'
                                      : 'bg-stone-200/70 text-stone-600'
                                  }`}
                                >
                                  {isDone ? 'Completed' : isActive ? `${st.progressPercent}% In Progress` : 'Upcoming'}
                                </span>
                              </div>
                              <div className="mt-2 flex items-center gap-2">
                                <div className="flex-1 h-1.5 rounded-full bg-stone-200/70 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all ${
                                      isDone ? 'bg-emerald-500' : isActive ? 'bg-amber-500' : 'bg-stone-300'
                                    }`}
                                    style={{ width: `${st.progressPercent}%` }}
                                  />
                                </div>
                                <span className="text-[11px] font-bold text-stone-600 tabular-nums w-8 text-right">
                                  {st.progressPercent}%
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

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
            <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 bg-[#181614] text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-400" />
                  <h2 className="font-semibold text-sm">Daily Site Work Updates &amp; Photos</h2>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-stone-800 text-white text-xs border border-stone-700"
                  />
                  {dateFilter && (
                    <button
                      type="button"
                      onClick={() => setDateFilter('')}
                      className="text-xs text-amber-300 hover:underline"
                    >
                      All Days
                    </button>
                  )}
                </div>
              </div>
              <div className="divide-y divide-stone-100">
                {(() => {
                  const list = dateFilter
                    ? portal.dailyUpdates.filter((u) => u.reportDate === dateFilter)
                    : portal.dailyUpdates;
                  if (!list.length) {
                    return (
                      <p className="text-sm text-stone-500 text-center py-8">
                        {dateFilter
                          ? `No daily updates recorded on ${dateFilter}.`
                          : 'Daily morning & evening site updates and photos will appear here.'}
                      </p>
                    );
                  }
                  return list.map((upd) => (
                    <div key={upd.id} className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#B86628] bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                          {upd.reportDate}
                        </span>
                        <span className="text-xs text-stone-500">
                          Workforce: {upd.workforceCount} • Weather: {upd.weather || 'Clear'}
                        </span>
                      </div>
                      <p className="text-sm text-stone-800">{upd.workSummary}</p>
                      {upd.photos.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                          {upd.photos.map((ph) => {
                            const url = publicApi.getPortalPhotoUrl(ph.id);
                            return (
                              <button
                                key={ph.id}
                                type="button"
                                onClick={() => setLightboxUrl(url)}
                                className="group relative rounded-xl overflow-hidden border border-stone-200 aspect-video bg-stone-100"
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
