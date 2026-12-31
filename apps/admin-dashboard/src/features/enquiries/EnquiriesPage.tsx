import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Eye, Mail, MapPin, MessageSquarePlus, Phone, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { cmsApi, Enquiry } from '../../services/api';

const STATUS_CARD_GRADIENT: Record<string, string> = {
  NEW: 'from-[#8B1E24] to-[#5E1117]',
  ASSIGNED: 'from-[#8B1E24] to-[#5E1117]',
  CONTACTED: 'from-[#16367A] to-[#0E2252]',
  FOLLOW_UP_REQUIRED: 'from-[#16367A] to-[#0E2252]',
  SITE_VISIT_SCHEDULED: 'from-[#92400E] to-[#5C2506]',
  QUOTATION_SENT: 'from-[#92400E] to-[#5C2506]',
  WON: 'from-[#0F5132] to-[#08331F]',
  LOST: 'from-[#334155] to-[#1E293B]',
  CLOSED: 'from-[#334155] to-[#1E293B]',
};

const ENQUIRY_STATUSES = [
  'NEW',
  'ASSIGNED',
  'CONTACTED',
  'FOLLOW_UP_REQUIRED',
  'SITE_VISIT_SCHEDULED',
  'QUOTATION_SENT',
  'WON',
  'LOST',
  'CLOSED',
];

export function EnquiriesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['enquiries'], queryFn: cmsApi.listEnquiries });

  const [detailEnq, setDetailEnq] = useState<Enquiry | null>(null);
  const [followupEnq, setFollowupEnq] = useState<Enquiry | null>(null);
  const [followupNotes, setFollowupNotes] = useState('');
  const [nextDate, setNextDate] = useState('');

  const [visitEnq, setVisitEnq] = useState<Enquiry | null>(null);
  const [proposedSite, setProposedSite] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [visitObs, setVisitObs] = useState('');

  const { data: followups } = useQuery({
    queryKey: ['enquiry-followups', detailEnq?.id],
    queryFn: () => cmsApi.listEnquiryFollowups(detailEnq!.id),
    enabled: Boolean(detailEnq),
  });

  const { data: siteVisits } = useQuery({
    queryKey: ['enquiry-visits', detailEnq?.id],
    queryFn: () => cmsApi.listEnquirySiteVisits(detailEnq!.id),
    enabled: Boolean(detailEnq),
  });

  const convertMut = useMutation({
    mutationFn: cmsApi.convertEnquiryToCustomer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['enquiries'] });
      qc.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => cmsApi.updateEnquiryStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enquiries'] }),
  });

  const followupMut = useMutation({
    mutationFn: ({ id, notes, nextFollowupDate }: { id: string; notes: string; nextFollowupDate?: string }) =>
      cmsApi.addEnquiryFollowup(id, { notes, nextFollowupDate }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['enquiry-followups', vars.id] });
      setFollowupEnq(null);
      setFollowupNotes('');
      setNextDate('');
    },
  });

  const visitMut = useMutation({
    mutationFn: ({ id, proposedSite, scheduledAt, observations }: { id: string; proposedSite: string; scheduledAt: string; observations?: string }) =>
      cmsApi.scheduleSiteVisit(id, { proposedSite, scheduledAt, observations }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['enquiries'] });
      qc.invalidateQueries({ queryKey: ['enquiry-visits', vars.id] });
      setVisitEnq(null);
      setProposedSite('');
      setScheduledAt('');
      setVisitObs('');
    },
  });

  const handleFollowup = (e: FormEvent) => {
    e.preventDefault();
    if (!followupEnq) return;
    followupMut.mutate({ id: followupEnq.id, notes: followupNotes, nextFollowupDate: nextDate || undefined });
  };

  const handleVisit = (e: FormEvent) => {
    e.preventDefault();
    if (!visitEnq) return;
    visitMut.mutate({
      id: visitEnq.id,
      proposedSite,
      scheduledAt: new Date(scheduledAt).toISOString(),
      observations: visitObs || undefined,
    });
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Enquiries</h1>

      {/* Mobile Colorful Card View (Zero Horizontal Scroll) */}
      <div className="md:hidden space-y-4">
        {isLoading ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">Loading...</div>
        ) : !data?.content.length ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No enquiries yet.</div>
        ) : (
          data.content.map((e) => {
            const gradient = STATUS_CARD_GRADIENT[e.status] || 'from-[#16367A] to-[#0E2252]';
            return (
              <div
                key={e.id}
                className={`rounded-xl bg-gradient-to-br ${gradient} text-white p-3.5 shadow-sm space-y-2.5`}
              >
                {/* Header: Name + Status Pill */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-white/75">#{e.referenceNumber}</span>
                    <h3 className="font-bold text-base text-white leading-snug">{e.fullName}</h3>
                  </div>
                  <select
                    value={e.status}
                    onChange={(ev) => statusMut.mutate({ id: e.id, status: ev.target.value })}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-slate-900 shrink-0"
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                {/* Frosted Glass Info Pills */}
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/15">
                    <Phone className="w-3 h-3 text-amber-300" /> {e.phone}
                  </span>
                  {e.location && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/15">
                      <MapPin className="w-3 h-3 text-amber-300" /> {e.location}
                    </span>
                  )}
                  {e.email && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/15">
                      <Mail className="w-3 h-3 text-amber-300" /> {e.email}
                    </span>
                  )}
                  {e.approxArea && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/15">
                      {e.approxArea} sq.ft
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    onClick={() => setDetailEnq(e)}
                    className="py-2 px-2 rounded-lg bg-white text-slate-900 font-semibold text-[11px] inline-flex items-center justify-center gap-1"
                  >
                    <Eye className="w-3 h-3" /> History
                  </button>
                  <button
                    onClick={() => setFollowupEnq(e)}
                    className="py-2 px-2 rounded-lg bg-white/15 text-white font-semibold text-[11px] inline-flex items-center justify-center gap-1"
                  >
                    <MessageSquarePlus className="w-3 h-3" /> Follow-up
                  </button>
                  <button
                    onClick={() => {
                      setVisitEnq(e);
                      setProposedSite(e.location || '');
                    }}
                    className="py-2 px-2 rounded-lg bg-white/15 text-white font-semibold text-[11px] inline-flex items-center justify-center gap-1"
                  >
                    <Calendar className="w-3 h-3" /> Visit
                  </button>
                  {!e.customerId && (
                    <button
                      onClick={() => convertMut.mutate(e.id)}
                      className="col-span-3 py-2 px-3 rounded-lg bg-amber-400 text-stone-950 font-bold text-xs inline-flex items-center justify-center"
                    >
                      + Convert to Customer
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full min-w-[920px] text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 whitespace-nowrap">Ref #</th>
              <th className="px-4 py-3 whitespace-nowrap">Name</th>
              <th className="px-4 py-3 whitespace-nowrap">Phone</th>
              <th className="px-4 py-3 whitespace-nowrap">Service / Area</th>
              <th className="px-4 py-3 whitespace-nowrap">Status</th>
              <th className="px-4 py-3 whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
            ) : !data?.content.length ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No enquiries yet.</td></tr>
            ) : (
              data.content.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{e.referenceNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">{e.fullName}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{e.phone}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {e.serviceType || '-'} {e.approxArea ? `(${e.approxArea} sq.ft)` : ''}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <select
                      value={e.status}
                      onChange={(ev) => statusMut.mutate({ id: e.id, status: ev.target.value })}
                      className="text-xs font-medium px-2.5 py-1 rounded-md border border-amber-200 bg-amber-50 text-amber-800"
                    >
                      {ENQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setDetailEnq(e)}
                        className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> View History
                      </button>
                      <button
                        onClick={() => setFollowupEnq(e)}
                        className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <MessageSquarePlus className="w-3 h-3" /> Follow-up
                      </button>
                      <button
                        onClick={() => {
                          setVisitEnq(e);
                          setProposedSite(e.location || '');
                        }}
                        className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <Calendar className="w-3 h-3" /> Site Visit
                      </button>
                      {!e.customerId && (
                        <button
                          onClick={() => convertMut.mutate(e.id)}
                          className="text-xs px-2.5 py-1 rounded bg-slate-900 text-white hover:bg-slate-800 font-medium"
                        >
                          Convert Customer
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* View Follow-up & Site Visit History Modal */}
      {detailEnq && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono text-slate-500">{detailEnq.referenceNumber} • {detailEnq.status}</span>
                <h2 className="text-lg font-bold text-slate-900">{detailEnq.fullName} ({detailEnq.phone})</h2>
                <p className="text-xs text-slate-500">
                  {detailEnq.location || 'No location'} {detailEnq.budgetRange ? `• Budget: ${detailEnq.budgetRange}` : ''}
                </p>
              </div>
              <button type="button" onClick={() => setDetailEnq(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Follow-up History</h3>
              {!followups?.length ? (
                <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg">No follow-ups recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {followups.map((f) => (
                    <div key={f.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm">
                      <p className="text-slate-800">{f.notes}</p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Logged: {f.createdAt.slice(0, 10)}
                        {f.nextFollowupDate ? ` • Next Follow-up: ${f.nextFollowupDate}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Scheduled Site Visits</h3>
              {!siteVisits?.length ? (
                <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg">No site visits scheduled yet.</p>
              ) : (
                <div className="space-y-2">
                  {siteVisits.map((v) => (
                    <div key={v.id} className="p-3 rounded-lg bg-amber-50/50 border border-amber-200 text-sm">
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-900">{v.proposedSite}</span>
                        <span className="text-xs font-semibold text-amber-800">{v.status}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        Scheduled: {new Date(v.scheduledAt).toLocaleString()}
                      </p>
                      {v.observations && <p className="text-xs text-slate-500 mt-1">{v.observations}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Follow-up Modal */}
      {followupEnq && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleFollowup} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Add Follow-up ({followupEnq.referenceNumber})</h3>
              <button type="button" onClick={() => setFollowupEnq(null)}><X className="w-4 h-4" /></button>
            </div>
            <textarea
              required
              rows={3}
              placeholder="Call summary / customer notes..."
              value={followupNotes}
              onChange={(e) => setFollowupNotes(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
            />
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Next Follow-up Date</label>
              <input type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            </div>
            <button type="submit" disabled={followupMut.isPending} className="w-full py-2 rounded-md bg-slate-900 text-white text-sm font-medium">
              Save Follow-up
            </button>
          </form>
        </div>
      )}

      {/* Site Visit Modal */}
      {visitEnq && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleVisit} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Schedule Site Visit ({visitEnq.referenceNumber})</h3>
              <button type="button" onClick={() => setVisitEnq(null)}><X className="w-4 h-4" /></button>
            </div>
            <input
              required
              placeholder="Proposed Site Address *"
              value={proposedSite}
              onChange={(e) => setProposedSite(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
            />
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date &amp; Time *</label>
              <input type="datetime-local" required value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            </div>
            <textarea
              rows={2}
              placeholder="Site observations / instructions..."
              value={visitObs}
              onChange={(e) => setVisitObs(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
            />
            <button type="submit" disabled={visitMut.isPending} className="w-full py-2 rounded-md bg-slate-900 text-white text-sm font-medium">
              Schedule Visit
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
