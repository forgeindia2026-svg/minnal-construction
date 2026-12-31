import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  ClipboardList,
  Coins,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Globe,
  HardHat,
  Inbox,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: string;
}

interface NavGroup {
  group?: string;
  groupIcon?: typeof Building2;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'PROJECTS',
    groupIcon: Building2,
    items: [
      { to: '/projects', label: 'Projects', icon: FolderKanban, permission: 'project.view' },
      { to: '/quotations', label: 'Quotations', icon: FileSpreadsheet },
      { to: '/enquiries', label: 'Enquiries', icon: Inbox },
      { to: '/customers', label: 'Customers', icon: Users },
    ],
  },
  {
    group: 'PURCHASE & SALES',
    groupIcon: ShoppingCart,
    items: [
      { to: '/purchase-bills', label: 'Purchase bills', icon: Receipt, permission: 'report.finance.view' },
      { to: '/client-bills', label: 'Client bills', icon: FileText, permission: 'report.finance.view' },
    ],
  },
  {
    group: 'MONEY',
    groupIcon: Wallet,
    items: [
      { to: '/customer-receipts', label: 'Customer receipts', icon: ArrowDownLeft, permission: 'report.finance.view' },
      { to: '/supplier-payments', label: 'Supplier payments', icon: ArrowUpRight, permission: 'report.finance.view' },
      { to: '/expenses', label: 'Expenses', icon: IndianRupee, permission: 'report.finance.view' },
      { to: '/other-income', label: 'Other income', icon: Coins, permission: 'report.finance.view' },
      { to: '/finance', label: 'Finance overview', icon: IndianRupee, permission: 'report.finance.view' },
    ],
  },
  {
    group: 'SITE & LABOUR',
    groupIcon: HardHat,
    items: [
      { to: '/site-reports', label: 'Site Reports (DPR)', icon: ClipboardList },
      { to: '/inventory', label: 'Materials & Stock', icon: Package, permission: 'inventory.view' },
      { to: '/employees', label: 'Employees', icon: HardHat, permission: 'employee.view' },
      { to: '/attendance', label: 'Attendance & GPS', icon: MapPin },
    ],
  },
  {
    group: 'ADMIN',
    items: [
      { to: '/users', label: 'Users & Roles', icon: ShieldCheck, permission: 'user.manage' },
      { to: '/website-cms', label: 'Website CMS', icon: Globe, permission: 'website.manage' },
    ],
  },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const canView = (item: NavItem) =>
    !item.permission || user?.permissions.includes(item.permission) || user?.roles.includes('SUPER_ADMIN');

  const sidebarContent = (
    <>
      <div className="h-16 px-4 flex items-center justify-between gap-2 border-b border-stone-800/90">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/images/minnal-logo.jpg"
            alt="Minnal Constructions"
            className="w-9 h-9 rounded-lg object-cover border border-amber-500/40 shrink-0"
          />
          <div className="min-w-0">
            <span className="block font-semibold text-white tracking-tight text-sm truncate">
              Minnal Constructions
            </span>
            <span className="block text-[10px] text-amber-400 uppercase tracking-wider">
              ERP &amp; Operations
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-stone-400 hover:text-white"
          aria-label="Close Menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
        {NAV_GROUPS.map((grp, idx) => {
          const items = grp.items.filter(canView);
          if (items.length === 0) return null;
          const GrpIcon = grp.groupIcon;
          return (
            <div key={grp.group ?? `top-${idx}`} className="space-y-0.5">
              {grp.group && (
                <div className="px-3 pt-1 pb-1.5 flex items-center gap-2 text-[10px] font-bold tracking-wider text-stone-500 uppercase">
                  {GrpIcon && <GrpIcon className="w-3.5 h-3.5 text-stone-500" />}
                  <span>{grp.group}</span>
                </div>
              )}
              {items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-[#B86628]/20 text-amber-400 border-l-2 border-amber-400'
                        : 'text-stone-400 hover:bg-stone-800/70 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-stone-800/90 bg-[#141210]">
        <div className="text-xs font-medium text-stone-200 mb-2 truncate">{user?.fullName}</div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-stone-300 bg-stone-800/60 hover:bg-stone-800 hover:text-white transition-colors"
        >
          <LogOut className="w-3.5 h-3.5 text-amber-400" /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="h-screen overflow-hidden flex bg-[#F3EFE8]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex w-64 h-screen bg-[#181614] text-stone-300 flex-col shrink-0 border-r border-stone-800">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[80vw] h-full bg-[#181614] text-stone-300 flex flex-col z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="h-16 shrink-0 bg-[#181614] backdrop-blur border-b border-stone-800 px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Mobile Header: Exact Customer Website Style */}
          <div className="flex lg:hidden items-center justify-between w-full gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/images/minnal-logo.jpg"
                alt="Minnal Constructions"
                className="h-10 w-10 rounded-lg object-cover border border-amber-400/30 shrink-0"
              />
              <div className="leading-tight min-w-0">
                <span className="block font-semibold text-base tracking-tight text-white truncate">
                  Minnal Constructions
                </span>
                <span className="block text-[10px] font-normal tracking-wider text-amber-400 uppercase truncate">
                  Striking Excellence in Construction
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-md text-stone-200 hover:bg-stone-800 shrink-0"
              aria-label="Open Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Desktop Header */}
          <div className="hidden lg:flex items-center justify-between w-full gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-sm font-medium text-stone-200 truncate">
                Operations &amp; Project Management
              </span>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 font-semibold shrink-0">
              {user?.roles.join(', ')}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
