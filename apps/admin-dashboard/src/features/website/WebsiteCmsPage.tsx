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
    mutationFn: cmsApi.uploadReel,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reels'] });
      setMessage('Project Reel uploaded to Customer App!');
      setReelTitle('');
      setReelLocation('');
      setReelCaption('');
      setReelFile(null);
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

      {/* Project Reels & Videos (Instagram Reels for Customer App) */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
        <div className="flex items-center gap-2">
          <Film className="w-5 h-5 text-[#B86628]" />
          <h2 className="font-bold text-slate-900">Upload Project Reels &amp; Videos (Customer App)</h2>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reelFile) return;
            reelMut.mutate({
              file: reelFile,
              title: reelTitle,
              location: reelLocation || undefined,
              category: reelCategory,
              caption: reelCaption || undefined,
            });
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input required placeholder="Project / Reel Title *" value={reelTitle} onChange={(e) => setReelTitle(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
          <input placeholder="Location (e.g. ECR, Chennai)" value={reelLocation} onChange={(e) => setReelLocation(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
          <select value={reelCategory} onChange={(e) => setReelCategory(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
            <option value="Interior">Interior</option>
            <option value="Site Progress">Site Progress</option>
          </select>
          <input
            required
            type="file"
            accept="video/mp4,video/webm,video/quicktime,image/*"
            onChange={(e) => setReelFile(e.target.files?.[0] || null)}
            className="px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
          <textarea
            placeholder="Caption / Project Highlights"
            value={reelCaption}
            onChange={(e) => setReelCaption(e.target.value)}
            className="md:col-span-2 px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={reelMut.isPending || !reelFile}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#181614] text-amber-300 text-sm font-semibold disabled:opacity-50"
            >
              <Upload className="w-4 h-4" /> {reelMut.isPending ? 'Uploading...' : 'Publish Reel to Customer App'}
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
