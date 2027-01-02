import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Calendar, Camera, CheckCircle2, ClipboardList, Eye, HardHat, MapPin, Plus, Printer, Trash2, Upload, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { cmsApi, SiteReport } from '../../services/api';

export function SiteReportsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'dpr' | 'issues'>('dpr');

  const { data: reports, isLoading } = useQuery({ queryKey: ['site-reports'], queryFn: cmsApi.listSiteReports });
  const { data: issues } = useQuery({ queryKey: ['site-issues'], queryFn: cmsApi.listSiteIssues });
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: cmsApi.listProjects });
  const { data: sites } = useQuery({ queryKey: ['sites'], queryFn: cmsApi.listSites });

  const [showDprModal, setShowDprModal] = useState(false);
  const [projectId, setProjectId] = useState('');
  const [siteId, setSiteId] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [workSummary, setWorkSummary] = useState('');
  const [workforceCount, setWorkforceCount] = useState('12');
  const [weather, setWeather] = useState('');
  const [nextDayPlan, setNextDayPlan] = useState('');
  const [delaysAndReasons, setDelaysAndReasons] = useState('');
  const [dprPhotos, setDprPhotos] = useState<File[]>([]);
  const [dprPhotoCaption, setDprPhotoCaption] = useState('');
  const [dprError, setDprError] = useState('');
  const [dprSavingMode, setDprSavingMode] = useState<'draft' | 'submit'>('submit');

  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueProjectId, setIssueProjectId] = useState('');
  const [issueCategory, setIssueCategory] = useState('QUALITY');
  const [issueSeverity, setIssueSeverity] = useState('MEDIUM');
  const [issueDesc, setIssueDesc] = useState('');

  const [photoReport, setPhotoReport] = useState<SiteReport | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});

  const { data: reportPhotos } = useQuery({
    queryKey: ['report-photos', photoReport?.id],
    queryFn: () => cmsApi.listReportPhotos(photoReport!.id),
    enabled: Boolean(photoReport),
  });

  useEffect(() => {
    if (!reportPhotos) return;
    reportPhotos.forEach((p) => {
      if (photoUrls[p.id]) return;
      if (p.storedPath && p.storedPath.startsWith('http')) {
        setPhotoUrls((prev) => ({ ...prev, [p.id]: p.storedPath! }));
      } else {
        cmsApi.fetchReportPhotoBlobUrl(p.id).then((url) => {
          setPhotoUrls((prev) => ({ ...prev, [p.id]: url }));
        }).catch(() => {});
      }
    });
  }, [reportPhotos, photoUrls]);

  const uploadPhotoMut = useMutation({
    mutationFn: ({ reportId, file, caption }: { reportId: string; file: File; caption?: string }) =>
      cmsApi.uploadReportPhoto(reportId, file, caption),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['report-photos', photoReport?.id] });
      setPhotoFile(null);
      setPhotoCaption('');
    },
  });

  const createDprMut = useMutation({
    mutationFn: async ({ mode }: { mode: 'draft' | 'submit' }) => {
      let resolvedSiteId = siteId;
      if (!resolvedSiteId && projectId) {
        const proj = projects?.content.find((p) => p.id === projectId);
        const createdSite = await cmsApi.createSite({
          projectId,
          siteName: proj ? `${proj.projectName} - Main Site` : 'Main Site',
          address: proj?.city,
        });
        resolvedSiteId = createdSite.id;
        qc.invalidateQueries({ queryKey: ['sites'] });
      }
      const created = await cmsApi.createSiteReport({
        projectId,
        siteId: resolvedSiteId,
        reportDate,
        weather: weather || undefined,
        workSummary,
        workforceCount: Number(workforceCount) || 0,
        nextDayPlan: nextDayPlan.trim() || undefined,
        delaysAndReasons: delaysAndReasons.trim() || undefined,
      });
      qc.invalidateQueries({ queryKey: ['site-reports'] });
      for (const file of dprPhotos) {
        await cmsApi.uploadReportPhoto(created.id, file, dprPhotoCaption.trim() || undefined);
      }
      if (mode === 'submit') {
        await cmsApi.reviewSiteReport(created.id, 'submit');
      }
      return created;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['site-reports'] });
      setShowDprModal(false);
      setWorkSummary('');
      setNextDayPlan('');
      setDelaysAndReasons('');
      setDprPhotos([]);
      setDprPhotoCaption('');
      setDprError('');
    },
    onError: (err: any) => {
      setDprError(err?.response?.data?.message || err?.message || 'Could not save report. Please check all fields.');
    },
  });

  const reviewMut = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'submit' | 'approve' | 'return' }) =>
      cmsApi.reviewSiteReport(id, action),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['site-reports'] }),
  });

  const deleteDprMut = useMutation({
    mutationFn: (id: string) => cmsApi.deleteSiteReport(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['site-reports'] }),
  });

  const createIssueMut = useMutation({
    mutationFn: cmsApi.createSiteIssue,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['site-issues'] });
      setShowIssueModal(false);
      setIssueDesc('');
    },
  });

  const closeIssueMut = useMutation({
    mutationFn: (id: string) => cmsApi.updateSiteIssue(id, { status: 'RESOLVED', correctiveAction: 'Resolved on site' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['site-issues'] }),
  });

  const filteredSites = sites?.content.filter((s) => s.projectId === projectId) ?? [];

  useEffect(() => {
    if (projectId && filteredSites.length === 1 && !siteId) {
      setSiteId(filteredSites[0].id);
    }
  }, [projectId, filteredSites, siteId]);

  const handleCreateDpr = (e: FormEvent) => {
    e.preventDefault();
    setDprError('');
    createDprMut.mutate({ mode: dprSavingMode });
  };

  const handleCreateIssue = (e: FormEvent) => {
    e.preventDefault();
    createIssueMut.mutate({
      projectId: issueProjectId,
      category: issueCategory,
      severity: issueSeverity,
      description: issueDesc,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('dpr')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium ${
              tab === 'dpr' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <ClipboardList className="w-4 h-4" /> Daily Site Reports (DPR)
          </button>
          <button
            onClick={() => setTab('issues')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium ${
              tab === 'issues' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <AlertTriangle className="w-4 h-4" /> Site Issues
          </button>
        </div>

        {tab === 'dpr' ? (
          <button
            onClick={() => setShowDprModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> New DPR
          </button>
        ) : (
          <button
            onClick={() => setShowIssueModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Log Site Issue
          </button>
        )}
      </div>

      {tab === 'dpr' ? (
        <>
          <div className="md:hidden space-y-3">
            {isLoading ? (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">Loading...</div>
            ) : !reports?.content.length ? (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No site reports yet.</div>
            ) : (
              reports.content.map((r) => (
                <div key={r.id} className="rounded-2xl bg-gradient-to-br from-[#16367A] to-[#0E2252] text-white p-5 shadow-md space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs text-amber-300">{r.reportDate}</span>
                      <p className="text-sm font-semibold text-white mt-1">{r.workSummary}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-slate-900 text-[10px] font-bold uppercase shrink-0">{r.status}</span>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className="px-3 py-1 rounded-lg bg-white/15 border border-white/15">Workers: {r.workforceCount}</span>
                    {r.weather && <span className="px-3 py-1 rounded-lg bg-white/15 border border-white/15">{r.weather}</span>}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button onClick={() => setPhotoReport(r)} className="flex-1 py-2 px-3 rounded-xl bg-white text-slate-900 font-semibold text-xs inline-flex items-center justify-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> View Report
                    </button>
                    {r.status === 'DRAFT' && (
                      <button onClick={() => reviewMut.mutate({ id: r.id, action: 'submit' })} className="flex-1 py-2 px-3 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs">Submit</button>
                    )}
                    {(r.status === 'DRAFT' || r.status === 'RETURNED') && (
                      <button
                        onClick={() => { if (confirm('Delete this report?')) deleteDprMut.mutate(r.id); }}
                        className="py-2 px-3 rounded-xl bg-rose-500 text-white font-bold text-xs inline-flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {r.status === 'SUBMITTED' && (
                      <>
                        <button onClick={() => reviewMut.mutate({ id: r.id, action: 'approve' })} className="flex-1 py-2 px-3 rounded-xl bg-emerald-400 text-stone-950 font-bold text-xs">Approve</button>
                        <button onClick={() => reviewMut.mutate({ id: r.id, action: 'return' })} className="flex-1 py-2 px-3 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs">Return</button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Work Summary</th>
                <th className="px-4 py-3">Workforce</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
              ) : !reports?.content.length ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No site reports yet.</td></tr>
              ) : (
                reports.content.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs">{r.reportDate}</td>
                    <td className="px-4 py-3 max-w-md truncate">
                      <button
                        type="button"
                        onClick={() => setPhotoReport(r)}
                        className="text-left font-medium text-slate-900 hover:text-amber-700 hover:underline truncate max-w-full"
                      >
                        {r.workSummary}
                      </button>
                    </td>
                    <td className="px-4 py-3">{r.workforceCount}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700">{r.status}</span></td>
                    <td className="px-4 py-3 flex flex-wrap gap-1.5">
                      <button
                        onClick={() => setPhotoReport(r)}
                        className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 inline-flex items-center gap-1 font-medium text-slate-700"
                      >
                        <Eye className="w-3 h-3" /> View
                      </button>
                      {r.status === 'DRAFT' && (
                        <button onClick={() => reviewMut.mutate({ id: r.id, action: 'submit' })} className="text-xs px-2.5 py-1 rounded bg-slate-900 text-white">Submit</button>
                      )}
                      {(r.status === 'DRAFT' || r.status === 'RETURNED') && (
                        <button
                          onClick={() => { if (confirm('Delete this report?')) deleteDprMut.mutate(r.id); }}
                          className="text-xs px-2.5 py-1 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      )}
                      {r.status === 'SUBMITTED' && (
                        <>
                          <button onClick={() => reviewMut.mutate({ id: r.id, action: 'approve' })} className="text-xs px-2.5 py-1 rounded bg-emerald-600 text-white">Approve</button>
                          <button onClick={() => reviewMut.mutate({ id: r.id, action: 'return' })} className="text-xs px-2.5 py-1 rounded bg-amber-600 text-white">Return</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        <>
          <div className="md:hidden space-y-3">
            {!issues?.content.length ? (
              <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No site issues logged.</div>
            ) : (
              issues.content.map((iss) => (
                <div key={iss.id} className="rounded-2xl bg-gradient-to-br from-[#8B1E24] to-[#5E1117] text-white p-5 shadow-md space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs text-amber-300">#{iss.issueNumber} • {iss.category}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-slate-900 text-[10px] font-bold uppercase">{iss.status}</span>
                  </div>
                  <p className="text-sm font-medium text-white">{iss.description}</p>
                  {iss.status === 'OPEN' && (
                    <button onClick={() => closeIssueMut.mutate(iss.id)} className="w-full py-2 rounded-xl bg-emerald-400 text-stone-950 font-bold text-xs">
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Issue #</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!issues?.content.length ? (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No site issues logged.</td></tr>
              ) : (
                issues.content.map((iss) => (
                  <tr key={iss.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs">{iss.issueNumber}</td>
                    <td className="px-4 py-3">{iss.category}</td>
                    <td className="px-4 py-3">{iss.severity}</td>
                    <td className="px-4 py-3 max-w-md truncate">{iss.description}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-amber-50 text-amber-700">{iss.status}</span></td>
                    <td className="px-4 py-3">
                      {iss.status === 'OPEN' && (
                        <button onClick={() => closeIssueMut.mutate(iss.id)} className="text-xs px-2.5 py-1 rounded bg-emerald-600 text-white">
                          Mark Resolved
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* New DPR Modal */}
      {showDprModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateDpr} className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Daily Site Report (DPR)</h2>
                <p className="text-xs text-slate-500">Enter today&apos;s work progress, workforce count, and site photo proof.</p>
              </div>
              <button type="button" onClick={() => setShowDprModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            {dprError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {dprError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Project *</label>
                <select
                  required
                  value={projectId}
                  onChange={(e) => { setProjectId(e.target.value); setSiteId(''); }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="">-- Select Project --</option>
                  {projects?.content.map((p) => (
                    <option key={p.id} value={p.id}>{p.projectCode} - {p.projectName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Site Location *</label>
                {projectId && filteredSites.length === 0 ? (
                  <div className="px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-600 bg-slate-50">
                    Main Site (auto-created on save)
                  </div>
                ) : (
                  <select
                    required={filteredSites.length > 0}
                    value={siteId}
                    onChange={(e) => setSiteId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="">-- Select Site --</option>
                    {filteredSites.map((s) => (
                      <option key={s.id} value={s.id}>{s.siteCode} - {s.siteName}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Report Date *</label>
                <input
                  type="date"
                  required
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Workers *</label>
                <input
                  type="number"
                  min={0}
                  required
                  placeholder="e.g. 12"
                  value={workforceCount}
                  onChange={(e) => setWorkforceCount(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Weather (Optional)</label>
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="">-- Optional --</option>
                  <option value="Clear">Clear</option>
                  <option value="Sunny">Sunny</option>
                  <option value="Cloudy">Cloudy</option>
                  <option value="Light Rain">Light Rain</option>
                  <option value="Heavy Rain">Heavy Rain</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Work Completed Today *</label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Ground floor column shuttering & 12 concrete footings poured"
                value={workSummary}
                onChange={(e) => setWorkSummary(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tomorrow&apos;s Plan (Optional)</label>
                <input
                  placeholder="e.g. Plinth beam bar bending"
                  value={nextDayPlan}
                  onChange={(e) => setNextDayPlan(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Delays / Issues (Optional)</label>
                <input
                  placeholder="e.g. Cement delivery delayed by 2 hrs"
                  value={delaysAndReasons}
                  onChange={(e) => setDelaysAndReasons(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-amber-600" /> Site Photo Proof (Optional)
                </label>
                {dprPhotos.length > 0 && (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {dprPhotos.length} photo{dprPhotos.length > 1 ? 's' : ''} selected
                  </span>
                )}
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => setDprPhotos(Array.from(e.target.files ?? []))}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800"
              />
              {dprPhotos.length > 0 && (
                <>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                    {dprPhotos.map((file, idx) => (
                      <div key={`${file.name}-${idx}`} className="relative rounded-lg overflow-hidden border border-slate-200 bg-white">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          className="w-full h-16 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setDprPhotos((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center text-[10px] hover:bg-rose-600"
                          title="Remove"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <input
                    placeholder="Photo caption (e.g. Column concreting progress)"
                    value={dprPhotoCaption}
                    onChange={(e) => setDprPhotoCaption(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                  />
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="submit"
                disabled={createDprMut.isPending}
                onClick={() => setDprSavingMode('draft')}
                className="flex-1 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                {createDprMut.isPending && dprSavingMode === 'draft' ? 'Saving...' : 'Save as Draft'}
              </button>
              <button
                type="submit"
                disabled={createDprMut.isPending}
                onClick={() => setDprSavingMode('submit')}
                className="flex-1 py-2.5 rounded-lg bg-[#181614] text-white text-sm font-semibold hover:bg-stone-800"
              >
                {createDprMut.isPending && dprSavingMode === 'submit' ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Site Issue Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreateIssue} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Log Site Issue</h2>
              <button type="button" onClick={() => setShowIssueModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <select required value={issueProjectId} onChange={(e) => setIssueProjectId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
              <option value="">Select Project *</option>
              {projects?.content.map((p) => (
                <option key={p.id} value={p.id}>{p.projectCode} - {p.projectName}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select value={issueCategory} onChange={(e) => setIssueCategory(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
                <option value="QUALITY">QUALITY</option>
                <option value="SAFETY">SAFETY</option>
                <option value="MATERIAL">MATERIAL</option>
                <option value="LABOUR">LABOUR</option>
              </select>
              <select value={issueSeverity} onChange={(e) => setIssueSeverity(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </div>
            <textarea required rows={3} placeholder="Issue description *" value={issueDesc} onChange={(e) => setIssueDesc(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <button type="submit" disabled={createIssueMut.isPending} className="w-full py-2.5 rounded-md bg-slate-900 text-white text-sm font-medium">
              Log Issue
            </button>
          </form>
        </div>
      )}
      {/* Full DPR Details & Photos Modal — Executive DPR Sheet */}
      {photoReport && (() => {
        const proj = projects?.content.find((p) => p.id === photoReport.projectId);
        const site = sites?.content.find((s) => s.id === photoReport.siteId);
        const statusStyles: Record<string, string> = {
          APPROVED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          SUBMITTED: 'bg-amber-100 text-amber-800 border-amber-200',
          RETURNED: 'bg-rose-100 text-rose-800 border-rose-200',
          DRAFT: 'bg-stone-100 text-stone-700 border-stone-200',
        };
        return (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200">
            {/* Branded DPR Sheet Header */}
            <div className="bg-[#181614] text-white px-6 py-5 rounded-t-2xl flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <img
                  src="/images/minnal-logo.jpg"
                  alt="Minnal Constructions"
                  className="w-11 h-11 rounded-xl object-cover border border-amber-500/40 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                      Minnal Constructions • Daily Progress Report
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusStyles[photoReport.status] || statusStyles.DRAFT}`}>
                      {photoReport.status === 'SUBMITTED' ? 'Pending Approval' : photoReport.status}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-white mt-1 truncate">
                    {proj ? `${proj.projectCode} — ${proj.projectName}` : 'Site Progress Report'}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-300 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" /> {photoReport.reportDate}
                    </span>
                    {site && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" /> {site.siteName}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  title="Print DPR"
                  className="p-2 rounded-lg bg-stone-800 text-stone-200 hover:bg-stone-700 hover:text-white transition"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoReport(null)}
                  className="p-2 rounded-lg bg-stone-800 text-stone-200 hover:bg-stone-700 hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Key Metrics Strip */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                    <HardHat className="w-3.5 h-3.5" /> Workforce
                  </p>
                  <p className="text-xl font-bold text-stone-900 mt-1">{photoReport.workforceCount} <span className="text-xs font-medium text-stone-500">Workers</span></p>
                </div>
                <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200/80">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-800">Weather</p>
                  <p className="text-xl font-bold text-stone-900 mt-1">{photoReport.weather || 'Not recorded'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                    <Camera className="w-3.5 h-3.5" /> Photo Proof
                  </p>
                  <p className="text-xl font-bold text-stone-900 mt-1">{reportPhotos?.length ?? 0} <span className="text-xs font-medium text-stone-500">Photos</span></p>
                </div>
              </div>

              {/* Work Summary Section */}
              <div className="rounded-xl border border-stone-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-600">
                  Work Executed Today
                </div>
                <div className="p-4 text-sm text-stone-800 leading-relaxed whitespace-pre-wrap bg-white">
                  {photoReport.workSummary}
                </div>
              </div>

              {/* Next Day Plan & Delays */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-stone-200 overflow-hidden">
                  <div className="px-4 py-2 bg-stone-50 border-b border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-600">
                    Tomorrow&apos;s Work Plan
                  </div>
                  <div className="p-3.5 text-sm text-stone-700 bg-white">
                    {photoReport.nextDayPlan || <span className="text-stone-400 italic">No plan recorded</span>}
                  </div>
                </div>
                <div className="rounded-xl border border-stone-200 overflow-hidden">
                  <div className="px-4 py-2 bg-stone-50 border-b border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-600">
                    Delays / Bottlenecks
                  </div>
                  <div className={`p-3.5 text-sm ${photoReport.delaysAndReasons ? 'bg-rose-50/50 text-rose-800 font-medium' : 'bg-white text-stone-400 italic'}`}>
                    {photoReport.delaysAndReasons || 'No delays reported'}
                  </div>
                </div>
              </div>

              {/* Site Photo Proof Gallery */}
              <div className="rounded-xl border border-stone-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-amber-600" /> Site Photo Proof ({reportPhotos?.length ?? 0})
                  </span>
                </div>
                <div className="p-4 space-y-4 bg-white">
                  {!reportPhotos?.length ? (
                    <div className="py-5 text-center text-xs text-stone-500 bg-stone-50 rounded-xl border border-dashed border-stone-300">
                      No site photos attached to this report yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {reportPhotos.map((p) => (
                        <div key={p.id} className="rounded-xl border border-stone-200 overflow-hidden bg-stone-50 shadow-xs">
                          {photoUrls[p.id] ? (
                            <img src={photoUrls[p.id]} alt={p.caption || p.fileName} className="w-full h-48 object-cover" />
                          ) : (
                            <div className="w-full h-48 flex items-center justify-center text-xs text-stone-400">Loading photo...</div>
                          )}
                          <div className="px-3 py-2 text-xs text-stone-700 font-medium truncate bg-white border-t border-stone-100">
                            {p.caption || p.fileName}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!photoFile) return;
                      uploadPhotoMut.mutate({ reportId: photoReport.id, file: photoFile, caption: photoCaption || undefined });
                    }}
                    className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex flex-wrap gap-2.5 items-center"
                  >
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      required
                      onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                      className="flex-1 min-w-[180px] text-xs text-stone-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-stone-900 file:text-white"
                    />
                    <input
                      placeholder="Photo caption (optional)"
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      className="px-3 py-1.5 border border-stone-300 rounded-lg text-xs bg-white"
                    />
                    <button
                      type="submit"
                      disabled={uploadPhotoMut.isPending}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#B86628] text-white text-xs font-semibold hover:bg-[#9f5620]"
                    >
                      <Upload className="w-3.5 h-3.5" /> {uploadPhotoMut.isPending ? 'Uploading...' : 'Attach Photo'}
                    </button>
                  </form>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setPhotoReport(null)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Close
                </button>
                <div className="flex flex-wrap gap-2">
                  {(photoReport.status === 'DRAFT' || photoReport.status === 'RETURNED') && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Delete this draft report?')) {
                            deleteDprMut.mutate(photoReport.id, { onSuccess: () => setPhotoReport(null) });
                          }
                        }}
                        className="px-4 py-2 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 inline-flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewMut.mutate({ id: photoReport.id, action: 'submit' }, { onSuccess: (updated) => setPhotoReport(updated) })}
                        className="px-4 py-2 rounded-lg bg-[#181614] text-white text-xs font-semibold hover:bg-stone-800 inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> Submit for Approval
                      </button>
                    </>
                  )}
                  {photoReport.status === 'SUBMITTED' && (
                    <>
                      <button
                        type="button"
                        onClick={() => reviewMut.mutate({ id: photoReport.id, action: 'return' }, { onSuccess: (updated) => setPhotoReport(updated) })}
                        className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
                      >
                        Send Back
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewMut.mutate({ id: photoReport.id, action: 'approve' }, { onSuccess: (updated) => setPhotoReport(updated) })}
                        className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve Report
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
