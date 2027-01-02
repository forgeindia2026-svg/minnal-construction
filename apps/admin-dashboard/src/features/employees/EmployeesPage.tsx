import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Edit3, Eye, EyeOff, HardHat, KeyRound, Phone, Plus, Search, UserCheck, Users, X } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { cmsApi, Employee } from '../../services/api';
import { useAuth } from '../auth/AuthContext';

const DESIGNATIONS = [
  'Site Manager',
  'Site Engineer',
  'Site Supervisor',
  'Project Manager',
  'Mason',
  'Carpenter',
  'Electrician',
  'Plumber',
  'Painter',
  'Bar Bender',
  'Helper / Labour',
  'Driver',
  'Accountant',
];

const DEPARTMENTS = [
  { value: 'SITE_OPERATIONS', label: 'Site Operations' },
  { value: 'ENGINEERING', label: 'Engineering' },
  { value: 'ADMIN_ACCOUNTS', label: 'Admin & Accounts' },
  { value: 'LOGISTICS', label: 'Logistics & Stores' },
];

export function EmployeesPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const canManage = user?.roles.includes('SUPER_ADMIN') || user?.permissions.includes('employee.manage') || user?.permissions.includes('user.manage');

  const { data: employees = [], isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: cmsApi.listEmployees,
  });
  const { data: projectsPage } = useQuery({
    queryKey: ['projects'],
    queryFn: cmsApi.listProjects,
  });
  const projects = projectsPage?.content ?? [];

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('Site Engineer');
  const [department, setDepartment] = useState('SITE_OPERATIONS');
  const [salaryType, setSalaryType] = useState<'MONTHLY' | 'DAILY'>('MONTHLY');
  const [salaryAmount, setSalaryAmount] = useState('');
  const [assignedProjectId, setAssignedProjectId] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginRole, setLoginRole] = useState('PROJECT_MANAGER');

  const { data: roles = [] } = useQuery({ queryKey: ['roles'], queryFn: cmsApi.listRoles });

  const resetForm = () => {
    setEditing(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setDesignation('Site Engineer');
    setDepartment('SITE_OPERATIONS');
    setSalaryType('MONTHLY');
    setSalaryAmount('');
    setAssignedProjectId('');
    setJoiningDate('');
    setAddress('');
    setNotes('');
    setLoginPassword('');
    setShowPassword(false);
    setLoginRole('PROJECT_MANAGER');
  };

  const openCreate = () => {
    resetForm();
    setShowModal(true);
  };

  const openEdit = (emp: Employee) => {
    setEditing(emp);
    setFullName(emp.fullName);
    setPhone(emp.phone);
    setEmail(emp.email || '');
    setDesignation(emp.designation);
    setDepartment(emp.department);
    setSalaryType(emp.salaryType === 'DAILY' ? 'DAILY' : 'MONTHLY');
    setSalaryAmount(String(emp.salaryAmount ?? ''));
    setAssignedProjectId(emp.assignedProjectId || '');
    setJoiningDate(emp.joiningDate || '');
    setAddress(emp.address || '');
    setNotes(emp.notes || '');
    setShowModal(true);
  };

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload = {
        fullName,
        phone,
        email: email || undefined,
        designation,
        department,
        salaryType,
        salaryAmount: Number(salaryAmount || 0),
        assignedProjectId: assignedProjectId || undefined,
        joiningDate: joiningDate || undefined,
        address: address || undefined,
        notes: notes || undefined,
      };
      const chosenRole = roles.some((r) => r.code === loginRole) ? loginRole : (roles[0]?.code || loginRole);
      if (editing) {
        const updated = await cmsApi.updateEmployee(editing.id, payload);
        if (loginPassword.trim().length >= 6) {
          const cleanDigits = phone.replace(/\D/g, '');
          const loginEmail = email.trim() || `${cleanDigits || 'staff'}@minnal.local`;
          await cmsApi.upsertEmployeeLogin({
            fullName: fullName.trim(),
            email: loginEmail,
            phone: phone.trim(),
            password: loginPassword.trim(),
            roleCodes: [chosenRole],
          });
        }
        return updated;
      }
      const created = await cmsApi.createEmployee(payload);
      if (loginPassword.trim().length >= 6) {
        const cleanDigits = phone.replace(/\D/g, '');
        const loginEmail = email.trim() || `${cleanDigits || 'staff'}@minnal.local`;
        await cmsApi.upsertEmployeeLogin({
          fullName: fullName.trim(),
          email: loginEmail,
          phone: phone.trim(),
          password: loginPassword.trim(),
          roleCodes: [chosenRole],
        });
      }
      return created;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['users'] });
      setShowModal(false);
      resetForm();
    },
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => cmsApi.updateEmployeeStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.employeeCode.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q) ||
        (e.assignedProjectName || '').toLowerCase().includes(q)
      );
    });
  }, [employees, search, statusFilter]);

  const activeCount = employees.filter((e) => e.status === 'ACTIVE').length;
  const monthlyPayroll = employees
    .filter((e) => e.status === 'ACTIVE' && e.salaryType === 'MONTHLY')
    .reduce((sum, e) => sum + Number(e.salaryAmount || 0), 0);
  const dailyWageCount = employees.filter((e) => e.status === 'ACTIVE' && e.salaryType === 'DAILY').length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveMut.mutate();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employees &amp; Site Workforce</h1>
          <p className="text-sm text-slate-500">
            Manage site engineers, supervisors, masons, electricians, helpers, salaries, and site assignments.
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#181614] text-white text-sm font-semibold hover:bg-stone-800 shadow-sm"
          >
            <Plus className="w-4 h-4 text-amber-400" /> Add Employee
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-amber-500 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Employees</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">{employees.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-emerald-500 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Active Staff</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-blue-500 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Monthly Payroll</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">₹{monthlyPayroll.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 border-t-4 border-t-orange-500 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Daily Wage Workers</span>
            <HardHat className="w-4 h-4 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1">{dailyWageCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, code, role, phone, or site..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
        <div className="flex gap-2">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                statusFilter === st
                  ? 'bg-[#181614] text-amber-300 border-[#181614]'
                  : 'bg-white text-slate-600 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">Loading employees...</div>
        ) : !filtered.length ? (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 text-center text-sm text-slate-500">
            No employees added yet. Tap &ldquo;Add Employee&rdquo; to register staff or site workers.
          </div>
        ) : (
          filtered.map((emp) => (
            <div
              key={emp.id}
              className="rounded-2xl bg-gradient-to-br from-[#1B3A2F] to-[#11261F] text-white p-5 shadow-md space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-amber-300">{emp.employeeCode}</span>
                  <h3 className="font-bold text-base text-white">{emp.fullName}</h3>
                  <p className="text-xs text-white/80">{emp.designation}</p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    emp.status === 'ACTIVE' ? 'bg-emerald-400 text-slate-950' : 'bg-stone-300 text-slate-800'
                  }`}
                >
                  {emp.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/15">
                <div className="flex items-center gap-1.5 text-white/90">
                  <Phone className="w-3.5 h-3.5 text-amber-300" />
                  <span>{emp.phone}</span>
                </div>
                <div className="text-right font-semibold text-amber-300">
                  ₹{Number(emp.salaryAmount || 0).toLocaleString('en-IN')}{' '}
                  <span className="text-[10px] text-white/75 font-normal">
                    / {emp.salaryType === 'DAILY' ? 'day' : 'month'}
                  </span>
                </div>
                <div className="col-span-2 text-white/80">
                  Site: <span className="text-white font-medium">{emp.assignedProjectName || 'Unassigned'}</span>
                </div>
              </div>

              {canManage && (
                <div className="flex items-center gap-2 pt-2 border-t border-white/15">
                  <button
                    onClick={() => openEdit(emp)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white text-slate-900 text-xs font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() =>
                      statusMut.mutate({ id: emp.id, status: emp.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })
                    }
                    className="px-3 py-2 rounded-lg bg-white/15 text-white text-xs font-semibold"
                  >
                    {emp.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-stone-200 overflow-x-auto shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF7F0] border-b border-stone-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Emp Code</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Designation &amp; Dept</th>
              <th className="px-4 py-3">Assigned Site</th>
              <th className="px-4 py-3">Salary / Wage</th>
              <th className="px-4 py-3">Status</th>
              {canManage && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {isLoading ? (
              <tr>
                <td colSpan={canManage ? 7 : 6} className="px-4 py-8 text-center text-slate-500">
                  Loading employees...
                </td>
              </tr>
            ) : !filtered.length ? (
              <tr>
                <td colSpan={canManage ? 7 : 6} className="px-4 py-8 text-center text-slate-500">
                  No employees found. Click &ldquo;Add Employee&rdquo; to add your team &amp; site workers.
                </td>
              </tr>
            ) : (
              filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#B86628]">{emp.employeeCode}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{emp.fullName}</div>
                    <div className="text-xs text-slate-500">{emp.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{emp.designation}</div>
                    <div className="text-xs text-slate-500">{emp.department.replace('_', ' ')}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{emp.assignedProjectName || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">
                      ₹{Number(emp.salaryAmount || 0).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {emp.salaryType === 'DAILY' ? 'Daily Wage' : 'Monthly Salary'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        emp.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => openEdit(emp)}
                        className="text-xs px-2.5 py-1 rounded-md border border-stone-200 hover:bg-stone-100 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          statusMut.mutate({ id: emp.id, status: emp.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })
                        }
                        className="text-xs px-2.5 py-1 rounded-md border border-stone-200 hover:bg-stone-100 font-medium"
                      >
                        {emp.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="font-bold text-lg text-slate-900">
                {editing ? `Edit Employee (${editing.employeeCode})` : 'Add New Employee'}
              </h2>
              <button type="button" onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {saveMut.isError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {(saveMut.error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                  'Could not save employee. Please check required fields.'}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Murugan S"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="employee@minnal.in"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Designation / Trade *</label>
                <select
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {DESIGNATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Salary / Wage Type</label>
                <select
                  value={salaryType}
                  onChange={(e) => setSalaryType(e.target.value as 'MONTHLY' | 'DAILY')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="MONTHLY">Monthly Salary</option>
                  <option value="DAILY">Daily Wage (Coolie)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {salaryType === 'DAILY' ? 'Daily Rate (₹) *' : 'Monthly Salary (₹) *'}
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={salaryAmount}
                  onChange={(e) => setSalaryAmount(e.target.value)}
                  placeholder={salaryType === 'DAILY' ? 'e.g. 900' : 'e.g. 25000'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned Site</label>
                <select
                  value={assignedProjectId}
                  onChange={(e) => setAssignedProjectId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="">-- Unassigned --</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.projectName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Joining Date</label>
                <input
                  type="date"
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City / Area"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Notes</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Emergency contact, Aadhaar last 4 digits, skills..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="sm:col-span-2 p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#B86628]" />
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      App / Portal Login Access (Phone + Password)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Login Password (Optional)</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          minLength={6}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Min 6 chars (for app login)"
                          className="w-full px-3 py-2 pr-9 bg-white border border-slate-300 rounded-lg text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Access Role</label>
                      <select
                        value={loginRole}
                        onChange={(e) => setLoginRole(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                      >
                        {roles.length > 0 ? (
                          roles.map((r) => (
                            <option key={r.code} value={r.code}>
                              {r.name || r.code}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="PROJECT_MANAGER">Site / Project Manager</option>
                            <option value="SITE_SUPERVISOR">Site Supervisor</option>
                            <option value="ACCOUNTANT">Accountant</option>
                            <option value="ADMIN">Admin</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Password kudutha, intha employee avanga <strong>Phone Number + Password</strong> potu Staff App &amp; Admin Portal-la login pannalam.
                  </p>
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveMut.isPending}
                className="px-5 py-2 rounded-lg bg-[#181614] text-amber-300 text-sm font-semibold hover:bg-stone-800 disabled:opacity-60"
              >
                {saveMut.isPending ? 'Saving...' : editing ? 'Save Changes' : 'Add Employee'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
