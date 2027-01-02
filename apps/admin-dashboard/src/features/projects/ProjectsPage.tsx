import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, IndianRupee, Layers, MapPin, Pencil, Plus, Share2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { cmsApi, Project } from '../../services/api';
import { SiteFinanceModal } from './SiteFinanceModal';

export function ProjectsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['projects'], queryFn: cmsApi.listProjects });
  const { data: customers } = useQuery({ queryKey: ['customers'], queryFn: cmsApi.listCustomers });
  const { data: sites } = useQuery({ queryKey: ['sites'], queryFn: cmsApi.listSites });

  const [showCreate, setShowCreate] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [city, setCity] = useState('');
  const [approvedBudget, setApprovedBudget] = useState('');
  const [contractValue, setContractValue] = useState('');

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [financeProject, setFinanceProject] = useState<Project | null>(null);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [editName, setEditName] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editContract, setEditContract] = useState('');
  const [editBudget, setEditBudget] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [stageName, setStageName] = useState('');
  const [siteName, setSiteName] = useState('');
  const [siteAddress, setSiteAddress] = useState('');

  const { data: stages } = useQuery({
    queryKey: ['project-stages', selectedProject?.id],
    queryFn: () => cmsApi.listProjectStages(selectedProject!.id),
    enabled: Boolean(selectedProject),
  });

  const createMut = useMutation({
    mutationFn: cmsApi.createProject,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      setShowCreate(false);
      setProjectName('');
      setCity('');
      setApprovedBudget('');
      setContractValue('');
    },
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => cmsApi.updateProjectStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });

  const editMut = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { projectName?: string; city?: string; contractValue?: number; approvedBudget?: number } }) =>
      cmsApi.updateProject(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['company-finance-summary'] });
      setEditProject(null);
    },
  });

  const openEdit = (p: Project) => {
    setEditProject(p);
    setEditName(p.projectName);
    setEditCity(p.city || '');
    setEditContract(p.contractValue ? String(p.contractValue) : '');
    setEditBudget(p.approvedBudget ? String(p.approvedBudget) : '');
  };

  const addStageMut = useMutation({
    mutationFn: ({ projectId, name, stageOrder }: { projectId: string; name: string; stageOrder: number }) =>
      cmsApi.addProjectStage(projectId, { name, stageOrder }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['project-stages', selectedProject?.id] });
      setStageName('');
    },
  });

  const updateStageMut = useMutation({
    mutationFn: ({ projectId, stageId, status, progressPercent }: { projectId: string; stageId: string; status: string; progressPercent: number }) =>
      cmsApi.updateProjectStage(projectId, stageId, { status, progressPercent }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project-stages', selectedProject?.id] }),
  });

  const addSiteMut = useMutation({
    mutationFn: cmsApi.createSite,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sites'] });
      setSiteName('');
      setSiteAddress('');
    },
  });

  const copyClientPortalLink = async (projectId: string) => {
    const token = await cmsApi.getProjectPortalToken(projectId);
    const publicBaseUrl =
      import.meta.env.VITE_PUBLIC_SITE_URL ||
      (window.location.hostname === 'localhost' ? 'http://localhost:5175' : 'https://minnal-construction.vercel.app');
    const url = `${publicBaseUrl}/track?token=${token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(projectId);
    window.setTimeout(() => setCopiedId((prev) => (prev === projectId ? null : prev)), 2500);
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    createMut.mutate({
      projectName,
      customerId,
      city: city || undefined,
      approvedBudget: approvedBudget ? Number(approvedBudget) : undefined,
      contractValue: contractValue ? Number(contractValue) : undefined,
    });
  };

  const projectSites = sites?.content.filter((s) => s.projectId === selectedProject?.id) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Sites</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" /> New Site / Project
        </button>
      </div>

      {/* Mobile Colorful Cards */}
      <div className="md:hidden space-y-4">
        {isLoading ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">Loading...</div>
        ) : !data?.content.length ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No sites yet.</div>
        ) : (
          data.content.map((p) => (
            <div key={p.id} className="rounded-xl bg-gradient-to-br from-[#181614] to-[#2C2621] text-white p-3.5 shadow-sm space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-amber-300">#{p.projectCode} • {p.city || 'India'}</span>
                  <h3 className="font-bold text-base text-white leading-snug">{p.projectName}</h3>
                </div>
                <select
                  value={p.status}
                  onChange={(e) => statusMut.mutate({ id: p.id, status: e.target.value })}
                  className="text-[10px] font-bold px-2 py-1 rounded-full bg-white text-stone-900 shrink-0"
                >
                  <option value="PLANNING">PLANNING</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="ON_HOLD">ON_HOLD</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div className="flex items-center justify-between border-y border-white/15 py-2 text-xs">
                <span className="text-stone-300">Full Site Value</span>
                <span className="text-base font-bold text-amber-400">₹{p.contractValue.toLocaleString()}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setFinanceProject(p)}
                  className="py-2 px-2.5 rounded-lg bg-emerald-500 text-stone-950 font-bold text-xs inline-flex items-center justify-center gap-1"
                >
                  <IndianRupee className="w-3.5 h-3.5" /> Payments &amp; Selavu
                </button>
                <button
                  onClick={() => setSelectedProject(p)}
                  className="py-2 px-2.5 rounded-lg bg-white/15 text-white font-semibold text-xs inline-flex items-center justify-center gap-1"
                >
                  <Layers className="w-3.5 h-3.5" /> Stages &amp; Sites
                </button>
                <button
                  onClick={() => copyClientPortalLink(p.id)}
                  className="col-span-2 py-2 px-2.5 rounded-lg bg-amber-400 text-stone-950 font-bold text-xs inline-flex items-center justify-center gap-1"
                >
                  {copiedId === p.id ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  {copiedId === p.id ? 'Client Portal Link Copied!' : 'Copy Client Portal Link'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Project Name</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Contract Value</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
            ) : !data?.content.length ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No projects yet.</td></tr>
            ) : (
              data.content.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{p.projectCode}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{p.projectName}</td>
                  <td className="px-4 py-3 text-slate-600">{p.city || '-'}</td>
                  <td className="px-4 py-3">₹{p.contractValue.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <select
                      value={p.status}
                      onChange={(e) => statusMut.mutate({ id: p.id, status: e.target.value })}
                      className="text-xs px-2 py-1 rounded border border-slate-200 bg-white"
                    >
                      <option value="PLANNING">PLANNING</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="ON_HOLD">ON_HOLD</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 flex flex-wrap gap-1.5">
                    <button
                      onClick={() => openEdit(p)}
                      className="text-xs px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => setFinanceProject(p)}
                      className="text-xs px-2.5 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1"
                    >
                      <IndianRupee className="w-3 h-3" /> Payments &amp; Expenses
                    </button>
                    <button
                      onClick={() => setSelectedProject(p)}
                      className="text-xs px-2.5 py-1 rounded bg-slate-900 text-white hover:bg-slate-800"
                    >
                      Stages &amp; Sites
                    </button>
                    <button
                      onClick={() => copyClientPortalLink(p.id)}
                      className="text-xs px-2.5 py-1 rounded bg-amber-100 text-[#B86628] border border-amber-300 hover:bg-amber-200 inline-flex items-center gap-1 font-semibold"
                    >
                      {copiedId === p.id ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
                      {copiedId === p.id ? 'Copied!' : 'Client Link'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Project Modal */}
      {editProject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              editMut.mutate({
                id: editProject.id,
                payload: {
                  projectName: editName,
                  city: editCity,
                  contractValue: editContract ? Number(editContract) : 0,
                  approvedBudget: editBudget ? Number(editBudget) : 0,
                },
              });
            }}
            className="bg-white rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Edit Project</h2>
              <button type="button" onClick={() => setEditProject(null)}><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Project Name *</label>
              <input required value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
              <input value={editCity} onChange={(e) => setEditCity(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Contract Value (₹)</label>
                <input type="number" value={editContract} onChange={(e) => setEditContract(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Approved Budget (Optional)</label>
                <input type="number" value={editBudget} onChange={(e) => setEditBudget(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
              </div>
            </div>
            <button type="submit" disabled={editMut.isPending} className="w-full py-2.5 rounded-md bg-slate-900 text-white text-sm font-medium">
              {editMut.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Create New Project</h2>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-4 h-4" /></button>
            </div>
            <input required placeholder="Project Name *" value={projectName} onChange={(e) => setProjectName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
              <option value="">Select Customer *</option>
              {customers?.content.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.customerCode})</option>
              ))}
            </select>
            <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" placeholder="Contract Value (₹)" value={contractValue} onChange={(e) => setContractValue(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
              <input type="number" placeholder="Approved Budget (Optional)" value={approvedBudget} onChange={(e) => setApprovedBudget(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-md text-sm" />
            </div>
            <button type="submit" disabled={createMut.isPending} className="w-full py-2.5 rounded-md bg-slate-900 text-white text-sm font-medium">
              {createMut.isPending ? 'Creating...' : 'Create Project'}
            </button>
          </form>
        </div>
      )}

      {/* Stages & Sites Drawer Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono text-slate-500">{selectedProject.projectCode}</span>
                <h2 className="text-lg font-bold text-slate-900">{selectedProject.projectName}</h2>
              </div>
              <button type="button" onClick={() => setSelectedProject(null)}><X className="w-5 h-5" /></button>
            </div>

            {/* Stages */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-600" /> Construction Stages
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addStageMut.mutate({ projectId: selectedProject.id, name: stageName, stageOrder: (stages?.length ?? 0) + 1 });
                }}
                className="flex gap-2"
              >
                <input required placeholder="Stage name (e.g. Foundation, Masonry, Roofing)" value={stageName} onChange={(e) => setStageName(e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 rounded-md text-sm" />
                <button type="submit" className="px-4 py-1.5 rounded-md bg-slate-900 text-white text-xs font-medium">Add Stage</button>
              </form>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {!stages?.length ? (
                  <p className="p-3 text-xs text-slate-500">No stages added yet.</p>
                ) : (
                  stages.map((s) => (
                    <div key={s.id} className="p-3 flex items-center justify-between gap-3 text-sm">
                      <div>
                        <span className="font-mono text-xs text-slate-400 mr-2">#{s.stageOrder}</span>
                        <span className="font-medium text-slate-900">{s.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">{s.progressPercent}%</span>
                        <button
                          onClick={() => updateStageMut.mutate({ projectId: selectedProject.id, stageId: s.id, status: 'IN_PROGRESS', progressPercent: 50 })}
                          className="text-xs px-2 py-1 rounded bg-amber-50 text-amber-700"
                        >
                          50%
                        </button>
                        <button
                          onClick={() => updateStageMut.mutate({ projectId: selectedProject.id, stageId: s.id, status: 'COMPLETED', progressPercent: 100 })}
                          className="text-xs px-2 py-1 rounded bg-emerald-50 text-emerald-700"
                        >
                          Complete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Sites */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-600" /> Project Sites
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addSiteMut.mutate({ projectId: selectedProject.id, siteName, address: siteAddress || undefined });
                }}
                className="flex flex-wrap gap-2"
              >
                <input required placeholder="Site Name *" value={siteName} onChange={(e) => setSiteName(e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 rounded-md text-sm" />
                <input placeholder="Address" value={siteAddress} onChange={(e) => setSiteAddress(e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 rounded-md text-sm" />
                <button type="submit" className="px-4 py-1.5 rounded-md bg-slate-900 text-white text-xs font-medium">Add Site</button>
              </form>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {projectSites.length === 0 ? (
                  <p className="p-3 text-xs text-slate-500">No sites added for this project yet.</p>
                ) : (
                  projectSites.map((st) => (
                    <div key={st.id} className="p-3 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-mono text-xs text-slate-400 mr-2">{st.siteCode}</span>
                        <span className="font-medium text-slate-900">{st.siteName}</span>
                      </div>
                      <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{st.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {financeProject && (
        <SiteFinanceModal project={financeProject} onClose={() => setFinanceProject(null)} />
      )}
    </div>
  );
}
