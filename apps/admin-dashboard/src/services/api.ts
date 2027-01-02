import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'cms_access_token';
export const REFRESH_STORAGE_KEY = 'cms_refresh_token';

const FALLBACK_API_URL =
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? '/api/v1'
    : 'https://minnal-construction.onrender.com/api/v1';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || FALLBACK_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    if ((status === 401 || status === 403) && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem(REFRESH_STORAGE_KEY);
      if (refreshToken) {
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post('/api/v1/auth/refresh', { refreshToken })
              .then((res) => {
                const { accessToken, refreshToken: newRefresh } = res.data.data;
                localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
                localStorage.setItem(REFRESH_STORAGE_KEY, newRefresh);
                return accessToken as string;
              })
              .finally(() => {
                refreshPromise = null;
              });
          }
          const newAccessToken = await refreshPromise;
          original.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(original);
        } catch {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(REFRESH_STORAGE_KEY);
        }
      }
    }
    return Promise.reject(error);
  }
);

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PageResult<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface UserMe {
  id: string;
  companyId: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}

export interface Enquiry {
  id: string;
  referenceNumber: string;
  customerId?: string;
  fullName: string;
  phone: string;
  email?: string;
  location?: string;
  serviceType?: string;
  approxArea?: number;
  budgetRange?: string;
  status: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId?: string;
  userId?: string;
  personName: string;
  roleLabel?: string;
  projectId?: string;
  projectName?: string;
  attendanceDate: string;
  checkInAt: string;
  checkInLat?: number;
  checkInLng?: number;
  checkInAccuracyM?: number;
  checkInNotes?: string;
  checkInPlace?: string;
  hasCheckInPhoto: boolean;
  checkOutAt?: string;
  checkOutLat?: number;
  checkOutLng?: number;
  checkOutNotes?: string;
  checkOutPlace?: string;
  hasCheckOutPhoto: boolean;
  lastLat?: number;
  lastLng?: number;
  lastPingAt?: string;
  status: string;
  workedMinutes: number;
  pingCount: number;
}

export interface LocationPing {
  id: string;
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  recordedAt: string;
}

export interface Customer {
  id: string;
  customerCode: string;
  customerType: string;
  name: string;
  phone: string;
  email?: string;
  billingAddress?: string;
  gstin?: string;
  status: string;
}

export interface QuotationItemPayload {
  description: string;
  unit: string;
  quantity: number;
  unitRate: number;
}

export interface QuotationItemResponse {
  id: string;
  itemOrder: number;
  description: string;
  unit: string;
  quantity: number;
  unitRate: number;
  lineAmount: number;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  revisionNumber: number;
  customerId: string;
  projectCategory?: string;
  siteAddress?: string;
  scopeOfWork?: string;
  subtotal: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  status: string;
  items?: QuotationItemResponse[];
  createdAt: string;
}

export interface Project {
  id: string;
  projectCode: string;
  projectName: string;
  customerId: string;
  projectCategory?: string;
  city?: string;
  contractValue: number;
  approvedBudget: number;
  status: string;
}

export interface ProjectStage {
  id: string;
  projectId: string;
  stageOrder: number;
  name: string;
  description?: string;
  plannedStart?: string;
  plannedEnd?: string;
  progressPercent: number;
  status: string;
}

export interface ProjectSite {
  id: string;
  projectId: string;
  siteCode: string;
  siteName: string;
  address?: string;
  status: string;
}

export interface SiteReport {
  id: string;
  projectId: string;
  siteId: string;
  reportDate: string;
  weather?: string;
  workSummary: string;
  workforceCount: number;
  delaysAndReasons?: string;
  safetyObservations?: string;
  nextDayPlan?: string;
  status: string;
}

export interface SiteIssue {
  id: string;
  projectId: string;
  issueNumber: string;
  category: string;
  severity: string;
  description: string;
  correctiveAction?: string;
  status: string;
}

export interface SiteFinanceSummary {
  projectId: string;
  projectCode: string;
  projectName: string;
  contractValue: number;
  approvedBudget: number;
  totalPaidByCustomer: number;
  balancePending: number;
  totalExpenses: number;
  netCashBalance: number;
  expensesByCategory: Record<string, number>;
}

export interface SiteCustomerPayment {
  id: string;
  paymentDate: string;
  amount: number;
  paymentMethod: string;
  referenceNumber?: string;
  notes?: string;
  createdAt: string;
}

export interface SiteExpense {
  id: string;
  expenseDate: string;
  category: string;
  description: string;
  payeeName?: string;
  amount: number;
  paymentMethod: string;
  notes?: string;
  createdAt: string;
}

export interface CompanyFinanceSummary {
  totalContractValue: number;
  totalCollected: number;
  totalPending: number;
  totalExpenses: number;
  sites: SiteFinanceSummary[];
}

export interface RoleItem {
  id: string;
  code: string;
  name: string;
}

export interface StaffUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  active: boolean;
  roles: string[];
  lastLoginAt?: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  phone: string;
  email?: string;
  designation: string;
  department: string;
  salaryType: string;
  salaryAmount: number;
  assignedProjectId?: string;
  assignedProjectName?: string;
  joiningDate?: string;
  address?: string;
  notes?: string;
  status: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId?: string;
  userId?: string;
  personName: string;
  roleLabel?: string;
  projectId?: string;
  projectName?: string;
  attendanceDate: string;
  checkInAt: string;
  checkInLat?: number;
  checkInLng?: number;
  checkInAccuracyM?: number;
  checkInNotes?: string;
  checkInPlace?: string;
  hasCheckInPhoto: boolean;
  checkOutAt?: string;
  checkOutLat?: number;
  checkOutLng?: number;
  checkOutNotes?: string;
  checkOutPlace?: string;
  hasCheckOutPhoto: boolean;
  lastLat?: number;
  lastLng?: number;
  lastPingAt?: string;
  status: string;
  workedMinutes: number;
  pingCount: number;
}

export interface LocationPing {
  id: string;
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  recordedAt: string;
}

export interface SiteReportPhoto {
  id: string;
  siteReportId: string;
  fileName: string;
  storedPath?: string;
  mimeType: string;
  fileSize: number;
  caption?: string;
  createdAt: string;
}

export interface MaterialBalance {
  id: string;
  materialCode: string;
  name: string;
  category: string;
  unit: string;
  minimumStock: number;
  defaultRate: number;
  availableQuantity: number;
  lowStock: boolean;
}

export interface EnquiryFollowup {
  id: string;
  enquiryId: string;
  notes: string;
  nextFollowupDate?: string;
  createdAt: string;
}

export interface EnquirySiteVisit {
  id: string;
  enquiryId: string;
  proposedSite: string;
  scheduledAt: string;
  observations?: string;
  status: string;
}

export interface StockTransaction {
  id: string;
  materialId: string;
  materialName: string;
  projectId?: string;
  transactionType: string;
  quantity: number;
  unit: string;
  notes?: string;
  createdAt: string;
}

export const cmsApi = {
  login: async (email: string, password: string) => {
    const res = await api.post<ApiEnvelope<{ accessToken: string; refreshToken: string; user: UserMe }>>('/auth/login', { email, password });
    return res.data.data;
  },
  me: async () => {
    const res = await api.get<ApiEnvelope<UserMe>>('/auth/me');
    return res.data.data;
  },
  logout: async (refreshToken: string) => {
    await api.post('/auth/logout', { refreshToken });
  },

  listEnquiries: async () => {
    const res = await api.get<ApiEnvelope<PageResult<Enquiry>>>('/enquiries?size=50');
    return res.data.data;
  },
  updateEnquiryStatus: async (id: string, status: string) => {
    const res = await api.patch<ApiEnvelope<Enquiry>>(`/enquiries/${id}/status`, { status });
    return res.data.data;
  },
  listEnquiryFollowups: async (id: string) => {
    const res = await api.get<ApiEnvelope<EnquiryFollowup[]>>(`/enquiries/${id}/follow-ups`);
    return res.data.data;
  },
  addEnquiryFollowup: async (id: string, payload: { notes: string; nextFollowupDate?: string }) => {
    const res = await api.post(`/enquiries/${id}/follow-ups`, payload);
    return res.data.data;
  },
  listEnquirySiteVisits: async (id: string) => {
    const res = await api.get<ApiEnvelope<EnquirySiteVisit[]>>(`/enquiries/${id}/site-visits`);
    return res.data.data;
  },
  scheduleSiteVisit: async (id: string, payload: { proposedSite: string; scheduledAt: string; observations?: string }) => {
    const res = await api.post(`/enquiries/${id}/site-visits`, payload);
    return res.data.data;
  },
  convertEnquiryToCustomer: async (id: string) => {
    const res = await api.post<ApiEnvelope<Customer>>(`/enquiries/${id}/convert-to-customer`);
    return res.data.data;
  },

  listCustomers: async () => {
    const res = await api.get<ApiEnvelope<PageResult<Customer>>>('/customers?size=50');
    return res.data.data;
  },
  createCustomer: async (payload: { name: string; phone: string; email?: string; billingAddress?: string; gstin?: string }) => {
    const res = await api.post<ApiEnvelope<Customer>>('/customers', payload);
    return res.data.data;
  },

  listQuotations: async () => {
    const res = await api.get<ApiEnvelope<PageResult<Quotation>>>('/quotations?size=50');
    return res.data.data;
  },
  createQuotation: async (payload: {
    customerId: string;
    projectCategory?: string;
    siteAddress?: string;
    scopeOfWork?: string;
    discountAmount?: number;
    taxPercent?: number;
    validityDate?: string;
    items: QuotationItemPayload[];
  }) => {
    const res = await api.post<ApiEnvelope<Quotation>>('/quotations', payload);
    return res.data.data;
  },
  transitionQuotation: async (id: string, action: 'submit-review' | 'approve' | 'send' | 'accept') => {
    const res = await api.post<ApiEnvelope<Quotation>>(`/quotations/${id}/${action}`);
    return res.data.data;
  },
  deleteDraftQuotation: async (id: string) => {
    await api.delete(`/quotations/${id}`);
  },
  convertQuotationToProject: async (id: string, projectName: string) => {
    const res = await api.post<ApiEnvelope<{ projectId: string }>>(`/quotations/${id}/convert-to-project`, { projectName });
    return res.data.data;
  },

  listProjects: async () => {
    const res = await api.get<ApiEnvelope<PageResult<Project>>>('/projects?size=50');
    return res.data.data;
  },
  createProject: async (payload: { projectName: string; customerId: string; projectCategory?: string; city?: string; approvedBudget?: number; contractValue?: number }) => {
    const res = await api.post<ApiEnvelope<Project>>('/projects', payload);
    return res.data.data;
  },
  updateProject: async (
    id: string,
    payload: { projectName?: string; city?: string; contractValue?: number; approvedBudget?: number }
  ) => {
    const res = await api.patch<ApiEnvelope<Project>>(`/projects/${id}`, payload);
    return res.data.data;
  },
  updateProjectStatus: async (id: string, status: string) => {
    const res = await api.patch<ApiEnvelope<Project>>(`/projects/${id}/status`, { status });
    return res.data.data;
  },
  listProjectStages: async (projectId: string) => {
    const res = await api.get<ApiEnvelope<ProjectStage[]>>(`/projects/${projectId}/stages`);
    return res.data.data;
  },
  addProjectStage: async (projectId: string, payload: { stageOrder: number; name: string; description?: string }) => {
    const res = await api.post<ApiEnvelope<ProjectStage>>(`/projects/${projectId}/stages`, payload);
    return res.data.data;
  },
  updateProjectStage: async (projectId: string, stageId: string, payload: { status?: string; progressPercent?: number }) => {
    const res = await api.patch<ApiEnvelope<ProjectStage>>(`/projects/${projectId}/stages/${stageId}`, payload);
    return res.data.data;
  },
  getProjectPortalToken: async (projectId: string) => {
    const res = await api.get<ApiEnvelope<{ portalToken: string }>>(`/projects/${projectId}/portal-token`);
    return res.data.data.portalToken;
  },

  listSites: async () => {
    const res = await api.get<ApiEnvelope<PageResult<ProjectSite>>>('/sites?size=50');
    return res.data.data;
  },
  createSite: async (payload: { projectId: string; siteName: string; address?: string }) => {
    const res = await api.post<ApiEnvelope<ProjectSite>>('/sites', payload);
    return res.data.data;
  },

  listSiteReports: async () => {
    const res = await api.get<ApiEnvelope<PageResult<SiteReport>>>('/site-reports?size=50');
    return res.data.data;
  },
  createSiteReport: async (payload: {
    projectId: string;
    siteId: string;
    reportDate: string;
    weather?: string;
    workSummary: string;
    workforceCount: number;
    delaysAndReasons?: string;
    safetyObservations?: string;
    nextDayPlan?: string;
  }) => {
    const res = await api.post<ApiEnvelope<SiteReport>>('/site-reports', payload);
    return res.data.data;
  },
  reviewSiteReport: async (id: string, action: 'submit' | 'approve' | 'return', comments?: string) => {
    const res = await api.post<ApiEnvelope<SiteReport>>(`/site-reports/${id}/${action}`, comments ? { comments } : {});
    return res.data.data;
  },
  deleteSiteReport: async (id: string) => {
    await api.delete(`/site-reports/${id}`);
  },

  listSiteIssues: async () => {
    const res = await api.get<ApiEnvelope<PageResult<SiteIssue>>>('/site-issues?size=50');
    return res.data.data;
  },
  createSiteIssue: async (payload: { projectId: string; category: string; severity: string; description: string }) => {
    const res = await api.post<ApiEnvelope<SiteIssue>>('/site-issues', payload);
    return res.data.data;
  },
  updateSiteIssue: async (id: string, payload: { status?: string; correctiveAction?: string }) => {
    const res = await api.patch<ApiEnvelope<SiteIssue>>(`/site-issues/${id}`, payload);
    return res.data.data;
  },

  getSiteFinanceSummary: async (projectId: string) => {
    const res = await api.get<ApiEnvelope<SiteFinanceSummary>>(`/projects/${projectId}/finance/summary`);
    return res.data.data;
  },
  listSitePayments: async (projectId: string) => {
    const res = await api.get<ApiEnvelope<SiteCustomerPayment[]>>(`/projects/${projectId}/finance/payments`);
    return res.data.data;
  },
  recordSitePayment: async (
    projectId: string,
    payload: { paymentDate: string; amount: number; paymentMethod: string; referenceNumber?: string; notes?: string }
  ) => {
    const res = await api.post<ApiEnvelope<SiteCustomerPayment>>(`/projects/${projectId}/finance/payments`, payload);
    return res.data.data;
  },
  listSiteExpenses: async (projectId: string) => {
    const res = await api.get<ApiEnvelope<SiteExpense[]>>(`/projects/${projectId}/finance/expenses`);
    return res.data.data;
  },
  recordSiteExpense: async (
    projectId: string,
    payload: { expenseDate: string; category: string; description: string; payeeName?: string; amount: number; paymentMethod?: string; attachmentUrl?: string }
  ) => {
    const res = await api.post<ApiEnvelope<SiteExpense>>(`/projects/${projectId}/finance/expenses`, payload);
    return res.data.data;
  },

  createWebsiteService: async (payload: { title: string; slug: string; summary: string; displayOrder: number; published: boolean }) => {
    const res = await api.post('/admin/website/services', payload);
    return res.data.data;
  },
  createPortfolioProject: async (payload: { title: string; slug: string; category: string; location: string; summary: string; completionStatus: string; completionYear: number; published: boolean }) => {
    const res = await api.post('/admin/website/portfolio-projects', payload);
    return res.data.data;
  },

  getCompanyFinanceSummary: async () => {
    const res = await api.get<ApiEnvelope<CompanyFinanceSummary>>('/finance/company-summary');
    return res.data.data;
  },
  listAccountingEntries: async (type?: string) => {
    const res = await api.get<ApiEnvelope<{
      id: string;
      projectId?: string;
      projectName: string;
      projectCode: string;
      entryType: string;
      partyName: string;
      referenceNo?: string;
      entryDate: string;
      amount: number;
      paymentMode?: string;
      status: string;
      notes?: string;
      attachmentUrl?: string;
    }[]>>(type ? `/finance/entries?type=${encodeURIComponent(type)}` : '/finance/entries');
    return res.data.data;
  },
  createAccountingEntry: async (payload: {
    projectId?: string;
    entryType: string;
    partyName: string;
    referenceNo?: string;
    entryDate: string;
    amount: number;
    paymentMode?: string;
    status?: string;
    notes?: string;
    attachmentUrl?: string;
  }) => {
    const res = await api.post('/finance/entries', payload);
    return res.data.data;
  },
  uploadBillAttachment: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post<ApiEnvelope<{ url: string }>>('/finance/upload-bill', form);
    return res.data.data.url;
  },
  updateAccountingStatus: async (id: string, status: string) => {
    const res = await api.patch(`/finance/entries/${id}/status`, { status });
    return res.data.data;
  },
  deleteAccountingEntry: async (id: string) => {
    const res = await api.delete(`/finance/entries/${id}`);
    return res.data.data;
  },
  listAllCustomerReceipts: async () => {
    const res = await api.get<ApiEnvelope<{
      id: string;
      projectId: string;
      projectName: string;
      projectCode: string;
      customerName: string;
      amount: number;
      paymentDate: string;
      paymentMode: string;
      referenceNumber?: string;
      notes?: string;
    }[]>>('/finance/customer-receipts');
    return res.data.data;
  },
  listAllExpenses: async () => {
    const res = await api.get<ApiEnvelope<{
      id: string;
      projectId: string;
      projectName: string;
      projectCode: string;
      category: string;
      description: string;
      amount: number;
      expenseDate: string;
      paidTo?: string;
      paymentMode: string;
      attachmentUrl?: string;
    }[]>>('/finance/expenses');
    return res.data.data;
  },
  listErpRecords: async (type: string) => {
    const res = await api.get<ApiEnvelope<{
      id: string;
      projectId?: string;
      projectName: string;
      recordType: string;
      code?: string;
      title: string;
      subtitle?: string;
      amount: number;
      recordDate?: string;
      status: string;
      notes?: string;
    }[]>>(`/erp/records?type=${encodeURIComponent(type)}`);
    return res.data.data;
  },
  createErpRecord: async (payload: {
    projectId?: string;
    recordType: string;
    code?: string;
    title: string;
    subtitle?: string;
    amount?: number;
    recordDate?: string;
    status?: string;
    notes?: string;
  }) => {
    const res = await api.post('/erp/records', payload);
    return res.data.data;
  },
  deleteErpRecord: async (id: string) => {
    const res = await api.delete(`/erp/records/${id}`);
    return res.data.data;
  },
  getErpReport: async (reportKey: string) => {
    const res = await api.get<ApiEnvelope<{
      title: string;
      subtitle: string;
      columns: string[];
      rows: string[][];
      summary: { label: string; value: string }[];
    }>>(`/erp/reports/${encodeURIComponent(reportKey)}`);
    return res.data.data;
  },
  listRoles: async () => {
    const res = await api.get<ApiEnvelope<RoleItem[]>>('/roles');
    return res.data.data;
  },
  listUsers: async () => {
    const res = await api.get<ApiEnvelope<StaffUser[]>>('/users');
    return res.data.data;
  },
  listAdminReels: async () => {
    const res = await api.get<ApiEnvelope<{ id: string; title: string; location?: string; category: string; caption?: string; mediaType: string; likesCount: number }[]>>('/admin/website/reels');
    return res.data.data;
  },
  uploadReel: async (
    payload: { file: File; title: string; location?: string; category?: string; caption?: string },
    onProgress?: (pct: number) => void
  ) => {
    const form = new FormData();
    form.append('file', payload.file);
    form.append('title', payload.title);
    if (payload.location) form.append('location', payload.location);
    if (payload.category) form.append('category', payload.category);
    if (payload.caption) form.append('caption', payload.caption);
    const res = await api.post('/admin/website/reels', form, {
      timeout: 180000,
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });
    return res.data.data;
  },
  deleteReel: async (id: string) => {
    await api.delete(`/admin/website/reels/${id}`);
  },
  createUser: async (payload: { fullName: string; email: string; phone?: string; password: string; roleCodes: string[] }) => {
    const res = await api.post<ApiEnvelope<StaffUser>>('/users', payload);
    return res.data.data;
  },
  upsertEmployeeLogin: async (payload: { fullName: string; email: string; phone?: string; password: string; roleCodes: string[] }) => {
    const res = await api.post<ApiEnvelope<StaffUser>>('/users/upsert-login', payload);
    return res.data.data;
  },
  updateUserStatus: async (id: string, active: boolean) => {
    const res = await api.patch<ApiEnvelope<StaffUser>>(`/users/${id}/status`, { active });
    return res.data.data;
  },

  listReportPhotos: async (reportId: string) => {
    const res = await api.get<ApiEnvelope<SiteReportPhoto[]>>(`/site-reports/${reportId}/photos`);
    return res.data.data;
  },
  uploadReportPhoto: async (reportId: string, file: File, caption?: string) => {
    const form = new FormData();
    form.append('file', file);
    if (caption) form.append('caption', caption);
    const res = await api.post<ApiEnvelope<SiteReportPhoto>>(`/site-reports/${reportId}/photos`, form);
    return res.data.data;
  },
  fetchReportPhotoBlobUrl: async (photoId: string) => {
    const res = await api.get(`/site-report-photos/${photoId}/file`, { responseType: 'blob' });
    return URL.createObjectURL(res.data);
  },

  listMaterials: async () => {
    const res = await api.get<ApiEnvelope<MaterialBalance[]>>('/materials');
    return res.data.data;
  },
  createMaterial: async (payload: { name: string; category: string; unit: string; minimumStock?: number; defaultRate?: number }) => {
    const res = await api.post('/materials', payload);
    return res.data.data;
  },
  stockIn: async (payload: { materialId: string; projectId?: string; quantity: number; notes?: string }) => {
    const res = await api.post<ApiEnvelope<StockTransaction>>('/inventory/stock-in', payload);
    return res.data.data;
  },
  issueToSite: async (payload: { materialId: string; projectId?: string; quantity: number; notes?: string }) => {
    const res = await api.post<ApiEnvelope<StockTransaction>>('/inventory/issue', payload);
    return res.data.data;
  },
  listStockTransactions: async () => {
    const res = await api.get<ApiEnvelope<StockTransaction[]>>('/inventory/transactions');
    return res.data.data;
  },

  listEmployees: async () => {
    const res = await api.get<ApiEnvelope<Employee[]>>('/employees');
    return res.data.data;
  },
  createEmployee: async (payload: {
    fullName: string;
    phone: string;
    email?: string;
    designation: string;
    department?: string;
    salaryType?: string;
    salaryAmount: number;
    assignedProjectId?: string;
    joiningDate?: string;
    address?: string;
    notes?: string;
  }) => {
    const res = await api.post<ApiEnvelope<Employee>>('/employees', payload);
    return res.data.data;
  },
  updateEmployee: async (
    id: string,
    payload: {
      fullName: string;
      phone: string;
      email?: string;
      designation: string;
      department?: string;
      salaryType?: string;
      salaryAmount: number;
      assignedProjectId?: string;
      joiningDate?: string;
      address?: string;
      notes?: string;
    }
  ) => {
    const res = await api.put<ApiEnvelope<Employee>>(`/employees/${id}`, payload);
    return res.data.data;
  },
  updateEmployeeStatus: async (id: string, status: string) => {
    const res = await api.patch<ApiEnvelope<Employee>>(`/employees/${id}/status`, { status });
    return res.data.data;
  },

  getMyActiveAttendance: async () => {
    const res = await api.get<ApiEnvelope<AttendanceRecord | null>>('/attendance/my-active');
    return res.data.data;
  },
  checkInAttendance: async (payload: {
    employeeId?: string;
    projectId?: string;
    latitude?: number;
    longitude?: number;
    accuracyMeters?: number;
    notes?: string;
  }) => {
    const res = await api.post<ApiEnvelope<AttendanceRecord>>('/attendance/check-in', payload);
    return res.data.data;
  },
  checkInWithPhoto: async (payload: {
    file: File;
    employeeId?: string;
    projectId?: string;
    latitude: number;
    longitude: number;
    accuracyMeters?: number;
    placeName?: string;
    notes?: string;
  }) => {
    const form = new FormData();
    form.append('file', payload.file);
    if (payload.employeeId) form.append('employeeId', payload.employeeId);
    if (payload.projectId) form.append('projectId', payload.projectId);
    form.append('latitude', String(payload.latitude));
    form.append('longitude', String(payload.longitude));
    if (payload.accuracyMeters != null) form.append('accuracyMeters', String(payload.accuracyMeters));
    if (payload.placeName) form.append('placeName', payload.placeName);
    if (payload.notes) form.append('notes', payload.notes);
    const res = await api.post<ApiEnvelope<AttendanceRecord>>('/attendance/check-in-photo', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
  checkOutWithPhoto: async (
    id: string,
    payload: {
      file: File;
      latitude: number;
      longitude: number;
      placeName?: string;
      notes?: string;
    }
  ) => {
    const form = new FormData();
    form.append('file', payload.file);
    form.append('latitude', String(payload.latitude));
    form.append('longitude', String(payload.longitude));
    if (payload.placeName) form.append('placeName', payload.placeName);
    if (payload.notes) form.append('notes', payload.notes);
    const res = await api.post<ApiEnvelope<AttendanceRecord>>(`/attendance/${id}/check-out-photo`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
  fetchAttendancePhotoBlobUrl: async (id: string, type: 'in' | 'out') => {
    const res = await api.get(`/attendance/${id}/photo/${type}`, { responseType: 'blob' });
    return URL.createObjectURL(res.data);
  },
  checkOutAttendance: async (id: string, payload: { latitude?: number; longitude?: number; notes?: string }) => {
    const res = await api.post<ApiEnvelope<AttendanceRecord>>(`/attendance/${id}/check-out`, payload);
    return res.data.data;
  },
  sendLocationPing: async (id: string, payload: { latitude: number; longitude: number; accuracyMeters?: number }) => {
    const res = await api.post<ApiEnvelope<AttendanceRecord>>(`/attendance/${id}/ping`, payload);
    return res.data.data;
  },
  listAttendance: async (date?: string) => {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    const res = await api.get<ApiEnvelope<AttendanceRecord[]>>(`/attendance${query}`);
    return res.data.data;
  },
  listAttendancePings: async (id: string) => {
    const res = await api.get<ApiEnvelope<LocationPing[]>>(`/attendance/${id}/pings`);
    return res.data.data;
  },
};
