import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, UserPlus, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { cmsApi } from '../../services/api';

export function UsersPage() {
  const qc = useQueryClient();
  const { data: users, isLoading } = useQuery({ queryKey: ['users'], queryFn: cmsApi.listUsers });
  const { data: roles } = useQuery({ queryKey: ['roles'], queryFn: cmsApi.listRoles });

  const [showCreate, setShowCreate] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [roleCode, setRoleCode] = useState('SITE_ENGINEER');

  const createMut = useMutation({
    mutationFn: cmsApi.createUser,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setShowCreate(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
    },
  });

  const statusMut = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => cmsApi.updateUserStatus(id, active),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    createMut.mutate({ fullName, email, phone: phone || undefined, password, roleCodes: [roleCode] });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users &amp; Staff Roles</h1>
          <p className="text-sm text-slate-500">Create accounts for Project Managers, Site Engineers, Accountants, and Customers.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
        >
          <UserPlus className="w-4 h-4" /> Add Staff / User
        </button>
      </div>

      {/* Mobile User Cards */}
      <div className="md:hidden space-y-3">
        {!users?.length ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">No users found.</div>
        ) : (
          users.map((u) => (
            <div key={u.id} className="rounded-2xl bg-gradient-to-br from-[#16367A] to-[#0E2252] text-white p-5 shadow-md space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-white">{u.fullName}</h3>
                  <p className="text-xs text-white/80">{u.email}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-white text-slate-900 text-[10px] font-bold uppercase">
                  {u.active ? 'ACTIVE' : 'DISABLED'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/15">
                <span className="text-xs px-2.5 py-1 rounded-lg bg-white/15">{u.roles.join(', ')}</span>
                <button
                  onClick={() => statusMut.mutate({ id: u.id, active: !u.active })}
                  className="text-xs px-3 py-1.5 rounded-lg bg-white text-slate-900 font-semibold"
                >
                  {u.active ? 'Disable' : 'Activate'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Users Table */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
            ) : !users?.length ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No users found.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{u.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 text-slate-600">{u.phone || '-'}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                      <ShieldCheck className="w-3 h-3" /> {u.roles.join(', ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                      {u.active ? 'ACTIVE' : 'DISABLED'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => statusMut.mutate({ id: u.id, active: !u.active })}
                      className="text-xs px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100"
                    >
                      {u.active ? 'Disable' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Add Staff / User Account</h2>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-4 h-4" /></button>
            </div>
            {createMut.isError && (
              <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700">
                Could not create user. Check email uniqueness &amp; password (min 8 chars).
              </div>
            )}
            <input required placeholder="Full Name *" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <input required type="email" placeholder="Email *" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <input required minLength={8} type="password" placeholder="Password (min 8 chars) *" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Role *</label>
              <select value={roleCode} onChange={(e) => setRoleCode(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
                {roles?.map((r) => (
                  <option key={r.id} value={r.code}>{r.name} ({r.code})</option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={createMut.isPending} className="w-full py-2.5 rounded-md bg-slate-900 text-white text-sm font-medium">
              {createMut.isPending ? 'Creating...' : 'Create User'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
