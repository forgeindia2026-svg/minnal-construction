import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import { LoginPage } from './features/auth/LoginPage';
import { AttendancePage } from './features/attendance/AttendancePage';
import { CustomersPage } from './features/customers/CustomersPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { EmployeesPage } from './features/employees/EmployeesPage';
import { EnquiriesPage } from './features/enquiries/EnquiriesPage';
import { FinancePage } from './features/finance/FinancePage';
import { AccountingPage } from './features/finance/AccountingPage';
import { InventoryPage } from './features/inventory/InventoryPage';
import { ProjectsPage } from './features/projects/ProjectsPage';
import { QuotationsPage } from './features/quotations/QuotationsPage';
import { SiteReportsPage } from './features/sites/SiteReportsPage';
import { UsersPage } from './features/users/UsersPage';
import { WebsiteCmsPage } from './features/website/WebsiteCmsPage';
import { AdminLayout } from './layouts/AdminLayout';

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function SwipeBackHandler() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t && t.clientX <= 28) {
        startX = t.clientX;
        startY = t.clientY;
        tracking = true;
      } else {
        tracking = false;
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      if (dx > 75 && dy < 50 && pathname !== '/') {
        navigate(-1);
      }
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [navigate, pathname]);
  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <SwipeBackHandler />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/enquiries" element={<EnquiriesPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/quotations" element={<QuotationsPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/sites" element={<ProjectsPage />} />
              <Route path="/site-reports" element={<SiteReportsPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/finance" element={<FinancePage />} />
              <Route path="/purchase-bills" element={<AccountingPage mode="PURCHASE_BILL" />} />
              <Route path="/client-bills" element={<AccountingPage mode="CLIENT_BILL" />} />
              <Route path="/customer-receipts" element={<AccountingPage mode="CUSTOMER_RECEIPT" />} />
              <Route path="/supplier-payments" element={<AccountingPage mode="SUPPLIER_PAYMENT" />} />
              <Route path="/expenses" element={<AccountingPage mode="EXPENSE" />} />
              <Route path="/other-income" element={<AccountingPage mode="OTHER_INCOME" />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/website-cms" element={<WebsiteCmsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
