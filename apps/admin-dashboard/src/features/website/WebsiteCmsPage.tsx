import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { HelpCircle, Film, Trash2, Upload } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { cmsApi } from '../../services/api';

export function WebsiteCmsPage() {
  const qc = useQueryClient();
  const [svcTitle, setSvcTitle] = useState('');
  const [svcSlug, setSvcSlug] = useState('');
  const [svcSummary, setSvcSummary] = useState('');
  const [projTitle, setProjTitle] = useState('');
  const [projSlug, setProjSlug] = useState('');
  const [projCategory, setProjCategory] = useState('Residential');
  const [projLocation, setProjLocation] = useState('');
  const [reelTitle, setReelTitle] = useState('');
  const [reelLocation, setReelLocation] = useState('');
  const [reelCategory, setReelCategory] = useState('Residential');
  const [reelCaption, setReelCaption] = useState('');
  const [reelFile, setReelFile] = useState<File | null>(null);
  const [reelPreviewUrl, setReelPreviewUrl] = useState<string | null>(null);
  const [reelProgress, setReelProgress] = useState<number>(0);
  const [reelError, setReelError] = useState<string>('');
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [message, setMessage] = useState('');

  const { data: reels = [] } = useQuery({ queryKey: ['admin-reels'], queryFn: cmsApi.listAdminReels });
  const { data: faqs = [] } = useQuery({ queryKey: ['erp-records', 'WEBSITE_FAQ'], queryFn: () => cmsApi.listErpRecords('WEBSITE_FAQ') });

  const faqMut = useMutation({
    mutationFn: () => cmsApi.createErpRecord({ recordType: 'WEBSITE_FAQ', title: faqQ.trim(), notes: faqA.trim() }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['erp-records', 'WEBSITE_FAQ'] });
      setMessage('FAQ published to Public Website!');
      setFaqQ('');
      setFaqA('');
    },
  });

  const delFaqMut = useMutation({
    mutationFn: (id: string) => cmsApi.deleteErpRecord(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['erp-records', 'WEBSITE_FAQ'] }),
  });

  const reelMut = useMutation({
    mutationFn: (payload: { file: File; title: string; location?: string; category?: string; caption?: string }) =>
      cmsApi.uploadReel(payload, setReelProgress),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reels'] });
      setMessage('Reel published to Website & Customer App!');
      setReelTitle('');
      setReelLocation('');
      setReelCaption('');
      setReelFile(null);
      setReelPreviewUrl(null);
      setReelProgress(0);
      setReelError('');
    },
    onError: (err: any) => {
      setReelProgress(0);
      setReelError(err?.response?.data?.message || err?.message || 'Upload failed. Please check file size (<50MB) or try again.');
    },
  });

  const delReelMut = useMutation({
    mutationFn: cmsApi.deleteReel,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-reels'] }),
  });

  const svcMut = useMutation({
    mutationFn: cmsApi.createWebsiteService,
    onSuccess: () => {
      setMessage('Service published to Public Website!');
      setSvcTitle('');
      setSvcSlug('');
      setSvcSummary('');
    },
  });

  const projMut = useMutation({
    mutationFn: cmsApi.createPortfolioProject,
    onSuccess: () => {
      setMessage('Portfolio project published to Public Website!');
      setProjTitle('');
      setProjSlug('');
      setProjLocation('');
    },
  });

  const handleSvc = (e: FormEvent) => {
    e.preventDefault();
    svcMut.mutate({ title: svcTitle, slug: svcSlug, summary: svcSummary, displayOrder: 1, published: true });
  };

  const handleProj = (e: FormEvent) => {
    e.preventDefault();
    projMut.mutate({
      title: projTitle,
      slug: projSlug,
      category: projCategory,
      location: projLocation,
      summary: `${projTitle} in ${projLocation}`,
      completionStatus: 'COMPLETED',
      completionYear: 2026,
      published: true,
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Website CMS</h1>
      {message && <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">{message}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSvc} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <h2 className="font-semibold text-slate-900">Publish Service</h2>
          <input required placeholder="Title (e.g. Turnkey Villas)" value={svcTitle} onChange={(e) => setSvcTitle(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          <input required placeholder="Slug (e.g. turnkey-villas)" value={svcSlug} onChange={(e) => setSvcSlug(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          <textarea placeholder="Short summary" value={svcSummary} onChange={(e) => setSvcSummary(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          <button type="submit" disabled={svcMut.isPending} className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm font-medium">Publish Service</button>
        </form>

        <form onSubmit={handleProj} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <h2 className="font-semibold text-slate-900">Publish Portfolio Project</h2>
          <input required placeholder="Title (e.g. Green Valley Villa)" value={projTitle} onChange={(e) => setProjTitle(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          <input required placeholder="Slug (e.g. green-valley-villa)" value={projSlug} onChange={(e) => setProjSlug(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Category" value={projCategory} onChange={(e) => setProjCategory(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <input required placeholder="City / Location" value={projLocation} onChange={(e) => setProjLocation(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
          </div>
          <button type="submit" disabled={projMut.isPending} className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm font-medium">Publish Project</button>
        </form>
      </div>

      {/* Project Reels & Videos — Instagram-style Studio */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-50 text-[#B86628]">
              <Film className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-bold text-slate-900">Upload Reels &amp; Gallery Media</h2>
              <p className="text-xs text-slate-500">Pick a video or photo — preview it in Instagram 9:16 format and publish.</p>
            </div>
          </div>
        </div>

        {reelError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {reelError}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reelFile) return;
            setReelError('');
            setReelProgress(0);
            reelMut.mutate({
              file: reelFile,
              title: reelTitle,
              location: reelLocation || undefined,
              category: reelCategory,
              caption: reelCaption || undefined,
            });
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left: Instagram 9:16 Phone Preview Picker */}
          <div className="lg:col-span-4">
            <label className="block relative rounded-3xl border-2 border-dashed border-stone-300 hover:border-amber-500 bg-stone-950 text-white aspect-[9/14] max-h-[380px] mx-auto overflow-hidden cursor-pointer transition-colors group">
              {reelPreviewUrl && reelFile ? (
                reelFile.type.startsWith('video/') ? (
                  <video
                    src={reelPreviewUrl}
                    controls
                    muted
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img src={reelPreviewUrl} alt="Reel preview" className="w-full h-full object-cover" />
                )
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3">
                  <span className="w-14 h-14 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Upload className="w-6 h-6" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">Tap to Select Video or Photo</p>
                    <p className="text-[11px] text-stone-400 mt-1">MP4, WEBM, MOV, JPG, PNG (Max 50 MB)</p>
                  </div>
                </div>
              )}
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setReelFile(f);
                  setReelError('');
                  if (f) {
                    setReelPreviewUrl(URL.createObjectURL(f));
                    if (!reelTitle) {
                      setReelTitle(f.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
                    }
                  } else {
                    setReelPreviewUrl(null);
                  }
                }}
                className="hidden"
              />
            </label>
            {reelFile && (
              <div className="mt-2 flex items-center justify-between text-xs text-stone-600 px-1">
                <span className="truncate max-w-[180px]">{reelFile.name}</span>
                <span className="font-semibold">{(reelFile.size / (1024 * 1024)).toFixed(1)} MB</span>
              </div>
            )}
          </div>

          {/* Right: Simple Instagram Post Details */}
          <div className="lg:col-span-8 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Reel Title *</label>
              <input
                required
                placeholder="e.g., Luxury Villa Elevation Walkthrough"
                value={reelTitle}
                onChange={(e) => setReelTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">Category</label>
              <div className="flex flex-wrap gap-2">
                {['Residential', 'Commercial', 'Interior', 'Site Progress'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setReelCategory(c)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      reelCategory === c
                        ? 'bg-[#181614] text-amber-300'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Location (Optional)</label>
              <input
                placeholder="e.g., Krishnagiri / Hosur"
                value={reelLocation}
                onChange={(e) => setReelLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Caption / Highlights (Optional)</label>
              <textarea
                rows={3}
                placeholder="Write a short description for customers..."
                value={reelCaption}
                onChange={(e) => setReelCaption(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-sm"
              />
            </div>

            {reelMut.isPending && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-stone-600">
                  <span>Uploading to cloud...</span>
                  <span>{reelProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                  <div className="h-full bg-amber-500 transition-all" style={{ width: `${reelProgress}%` }} />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={reelMut.isPending || !reelFile}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#181614] text-amber-300 text-sm font-bold hover:bg-stone-800 disabled:opacity-40"
            >
              <Upload className="w-4 h-4" />
              {reelMut.isPending ? `Publishing (${reelProgress}%)...` : 'Share Reel Now'}
            </button>
          </div>
        </form>

        {reels.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            {reels.map((r) => (
              <div key={r.id} className="p-3.5 rounded-xl bg-[#FAF7F0] border border-stone-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#B86628]">{r.mediaType} • {r.category}</div>
                  <div className="font-semibold text-sm text-slate-900 truncate">{r.title}</div>
                  <div className="text-xs text-slate-500 truncate">{r.location || 'India'} • ❤️ {r.likesCount}</div>
                </div>
                <button
                  onClick={() => delReelMut.mutate(r.id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                  title="Delete Reel"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Frequently Asked Questions (Manual Entry) */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#B86628]" />
          <div>
            <h2 className="font-bold text-slate-900">Frequently Asked Questions (FAQ)</h2>
            <p className="text-xs text-slate-500">Add custom questions &amp; answers to show on the Public Website.</p>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!faqQ.trim() || !faqA.trim()) return;
            faqMut.mutate();
          }}
          className="space-y-3"
        >
          <input
            required
            placeholder="Question (e.g., How long does it take to build a 2,000 sq.ft house?)"
            value={faqQ}
            onChange={(e) => setFaqQ(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Answer..."
            value={faqA}
            onChange={(e) => setFaqA(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
          <button
            type="submit"
            disabled={faqMut.isPending}
            className="px-4 py-2 rounded-lg bg-[#181614] text-amber-300 text-sm font-semibold disabled:opacity-50"
          >
            {faqMut.isPending ? 'Saving...' : 'Add FAQ'}
          </button>
        </form>

        {faqs.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            {faqs.map((f) => (
              <div key={f.id} className="p-3.5 rounded-xl bg-[#FAF7F0] border border-stone-200 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-900">{f.title}</div>
                  <div className="text-xs text-slate-600 mt-1">{f.notes}</div>
                </div>
                <button
                  type="button"
                  onClick={() => delFaqMut.mutate(f.id)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                  title="Delete FAQ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
