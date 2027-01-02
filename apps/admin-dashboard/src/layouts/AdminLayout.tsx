import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Coins,
  Database,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Globe,
  HardHat,
  Hash,
  Inbox,
  IndianRupee,
  Landmark,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: string;
  roles?: string[];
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
      { to: '/quotations', label: 'Quotations', icon: FileSpreadsheet, roles: ['ADMIN', 'SALES_EXECUTIVE'] },
      { to: '/enquiries', label: 'Enquiries', icon: Inbox, roles: ['ADMIN', 'SALES_EXECUTIVE'] },
      { to: '/site-reports', label: 'Site Reports (DPR)', icon: ClipboardList, roles: ['ADMIN', 'PROJECT_MANAGER', 'SITE_ENGINEER', 'SUPERVISOR'] },
    ],
  },
  {
    group: 'PURCHASE & SALES',
    groupIcon: ShoppingCart,
    items: [
      { to: '/purchase-bills', label: 'Purchase bills', icon: Receipt, permission: 'report.finance.view', roles: ['ADMIN', 'PROJECT_MANAGER', 'PURCHASE_MANAGER', 'ACCOUNTANT'] },
      { to: '/client-bills', label: 'Client bills', icon: FileText, permission: 'report.finance.view', roles: ['ADMIN', 'ACCOUNTANT'] },
    ],
  },
  {
    group: 'MONEY',
    groupIcon: Wallet,
    items: [
      { to: '/customer-receipts', label: 'Customer receipts', icon: ArrowDownLeft, permission: 'report.finance.view', roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/supplier-payments', label: 'Supplier payments', icon: ArrowUpRight, permission: 'report.finance.view', roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/expenses', label: 'Expenses', icon: IndianRupee, roles: ['ADMIN', 'PROJECT_MANAGER', 'SITE_ENGINEER', 'ACCOUNTANT'] },
      { to: '/other-income', label: 'Other income', icon: Coins, permission: 'report.finance.view', roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/finance', label: 'Finance overview', icon: IndianRupee, permission: 'report.finance.view', roles: ['ADMIN', 'ACCOUNTANT'] },
    ],
  },
  {
    group: 'LABOUR',
    groupIcon: HardHat,
    items: [
      { to: '/attendance', label: 'Daily attendance', icon: MapPin, roles: ['ADMIN', 'PROJECT_MANAGER', 'SITE_ENGINEER', 'SUPERVISOR'] },
      { to: '/wage-sheets', label: 'Wage sheets', icon: FileSpreadsheet, roles: ['ADMIN', 'PROJECT_MANAGER', 'ACCOUNTANT'] },
      { to: '/subcontract-labour', label: 'Subcontract labour', icon: Wrench, roles: ['ADMIN', 'PROJECT_MANAGER'] },
      { to: '/workers', label: 'Workers', icon: Users, roles: ['ADMIN', 'PROJECT_MANAGER', 'SITE_ENGINEER', 'SUPERVISOR'] },
      { to: '/employees', label: 'Employees', icon: HardHat, permission: 'employee.view', roles: ['ADMIN'] },
    ],
  },
  {
    group: 'MASTERS',
    groupIcon: Database,
    items: [
      { to: '/customers', label: 'Customers', icon: Users, roles: ['ADMIN', 'SALES_EXECUTIVE', 'ACCOUNTANT'] },
      { to: '/suppliers', label: 'Suppliers', icon: Truck, roles: ['ADMIN', 'PROJECT_MANAGER', 'PURCHASE_MANAGER', 'STORE_MANAGER'] },
      { to: '/items-work-types', label: 'Items & work types', icon: Layers, roles: ['ADMIN', 'PURCHASE_MANAGER'] },
      { to: '/item-categories', label: 'Item categories', icon: Tag, roles: ['ADMIN', 'PURCHASE_MANAGER'] },
      { to: '/inventory', label: 'Materials & Stock', icon: Package, permission: 'inventory.view', roles: ['ADMIN', 'PROJECT_MANAGER', 'SITE_ENGINEER', 'STORE_MANAGER', 'PURCHASE_MANAGER'] },
      { to: '/bank-accounts', label: 'Bank accounts', icon: Landmark, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/heads', label: 'Expense & income heads', icon: BookOpen, roles: ['ADMIN', 'ACCOUNTANT'] },
    ],
  },
  {
    group: 'SETTINGS',
    groupIcon: Settings,
    items: [
      { to: '/users', label: 'Users', icon: ShieldCheck, permission: 'user.manage', roles: ['ADMIN'] },
      { to: '/document-numbers', label: 'Document numbers', icon: Hash, roles: ['ADMIN'] },
      { to: '/company-details', label: 'Company details', icon: Building2, roles: ['ADMIN'] },
      { to: '/website-cms', label: 'Website CMS', icon: Globe, permission: 'website.manage', roles: ['ADMIN'] },
    ],
  },
  {
    group: 'REPORTS',
    groupIcon: BarChart3,
    items: [
      { to: '/reports/construction-mis', label: 'Construction MIS', icon: BarChart3, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/purchase', label: 'Purchase report', icon: Receipt, roles: ['ADMIN', 'PROJECT_MANAGER', 'ACCOUNTANT'] },
      { to: '/reports/monthly-purchase', label: 'Monthly purchase report', icon: FileSpreadsheet, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/daily-transactions', label: 'Daily transaction log', icon: ClipboardList, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/project-ledger', label: 'Project ledger', icon: BookOpen, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/client-ledger', label: 'Client ledger', icon: Users, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/supplier-ledger', label: 'Supplier ledger', icon: Truck, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/bank-ledger', label: 'Bank ledger', icon: Landmark, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/outstanding', label: 'Outstanding report', icon: IndianRupee, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/supplier-dues', label: 'Supplier dues', icon: ArrowUpRight, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/client-balances', label: 'Client balances', icon: ArrowDownLeft, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/cash-bank-book', label: 'Cash & bank book', icon: Wallet, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/spend-by-category', label: 'Spend by category', icon: Tag, roles: ['ADMIN', 'ACCOUNTANT'] },
      { to: '/reports/labour-cost', label: 'Labour cost', icon: HardHat, roles: ['ADMIN', 'PROJECT_MANAGER', 'ACCOUNTANT'] },
    ],
  },
  {
    group: 'CONTROL',
    groupIcon: Lock,
    items: [
      { to: '/users', label: 'Roles & rights', icon: ShieldCheck, permission: 'user.manage', roles: ['ADMIN'] },
      { to: '/activity-log', label: 'Activity log', icon: Activity, roles: ['ADMIN'] },
    ],
  },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({
    MASTERS: true,
    SETTINGS: true,
    REPORTS: true,
    CONTROL: true,
  });

  const toggleGroup = (group: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  const isSuperOrAdmin = user?.roles.includes('SUPER_ADMIN') || user?.roles.includes('ADMIN');

  const canView = (item: NavItem) => {
    if (isSuperOrAdmin) return true;
    if (item.roles && !item.roles.some((r) => user?.roles.includes(r))) {
      return false;
    }
    return !item.permission || Boolean(user?.permissions.includes(item.permission));
  };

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

      <nav className="flex-1 p-3 space-y-2.5 overflow-y-auto">
        {NAV_GROUPS.map((grp, idx) => {
          const items = grp.items.filter(canView);
          if (items.length === 0) return null;
          const GrpIcon = grp.groupIcon;
          const hasActiveItem = items.some((it) =>
            it.to === '/' ? location.pathname === '/' : location.pathname.startsWith(it.to)
          );
          const isCollapsed = Boolean(grp.group && collapsedGroups[grp.group] && !hasActiveItem);
          return (
            <div key={grp.group ?? `top-${idx}`} className="space-y-0.5">
              {grp.group && (
                <button
                  type="button"
                  onClick={() => toggleGroup(grp.group!)}
                  className="w-full px-3 py-1.5 rounded-lg flex items-center justify-between text-[10px] font-bold tracking-wider text-stone-400 hover:text-white hover:bg-stone-800/50 uppercase transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {GrpIcon && <GrpIcon className="w-3.5 h-3.5 text-stone-500" />}
                    <span>{grp.group}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {isCollapsed && (
                      <span className="px-1.5 py-0.5 rounded bg-stone-800 text-[9px] text-stone-400 font-semibold">
                        {items.length}
                      </span>
                    )}
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
                    )}
                  </span>
                </button>
              )}
              {!isCollapsed &&
                items.map(({ to, label, icon: Icon }) => (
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

        <main data-scroll-container="main" className="flex-1 p-4 sm:p-6 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
