import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  summary?: string;
  description?: string;
  displayOrder: number;
  published: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  slug: string;
  category: string;
  location?: string;
  summary?: string;
  description?: string;
  coverImageUrl?: string;
  completionStatus: string;
  completionYear?: number;
}

export interface PublicEnquiryPayload {
  fullName: string;
  phone: string;
  email?: string;
  location?: string;
  serviceType?: string;
  propertyType?: string;
  approxArea?: number;
  budgetRange?: string;
  expectedStartPeriod?: string;
  description?: string;
  consentContact: boolean;
}

export interface PublicEnquiryResult {
  referenceNumber: string;
  message: string;
}

export const publicApi = {
  getServices: async (): Promise<ServiceItem[]> => {
    const res = await api.get<ApiEnvelope<ServiceItem[]>>('/public/services');
    return res.data.data;
  },
  getProjects: async (): Promise<PortfolioProject[]> => {
    const res = await api.get<ApiEnvelope<PortfolioProject[]>>('/public/projects');
    return res.data.data;
  },
  getProjectBySlug: async (slug: string): Promise<PortfolioProject> => {
    const res = await api.get<ApiEnvelope<PortfolioProject>>(`/public/projects/${slug}`);
    return res.data.data;
  },
  submitEnquiry: async (payload: PublicEnquiryPayload): Promise<PublicEnquiryResult> => {
    const res = await api.post<ApiEnvelope<PublicEnquiryResult>>('/public/enquiries', payload);
    return res.data.data;
  },
  getPortalByToken: async (token: string): Promise<CustomerPortalData> => {
    const res = await api.get<ApiEnvelope<CustomerPortalData>>(`/public/portal/by-token/${encodeURIComponent(token)}`);
    return res.data.data;
  },
  lookupPortal: async (phone: string, projectCode?: string): Promise<CustomerPortalData> => {
    const q = new URLSearchParams({ phone });
    if (projectCode && projectCode.trim()) q.set('projectCode', projectCode.trim());
    const res = await api.get<ApiEnvelope<CustomerPortalData>>(`/public/portal/lookup?${q.toString()}`);
    return res.data.data;
  },
  getPortalPhotoUrl: (photoId: string) => `${API_BASE}/public/portal/photos/${photoId}`,
  getReels: async () => {
    const res = await api.get<{ data: PublicReel[] }>('/public/reels');
    return res.data.data;
  },
  getFaqs: async (): Promise<{ id: string; q: string; a: string }[]> => {
    const res = await api.get<ApiEnvelope<{ id: string; q: string; a: string }[]>>('/public/faqs');
    return res.data.data;
  },
  getReelMediaUrl: (id: string) => `${API_BASE}/public/reels/${id}/media`,
};

export interface PublicReel {
  id: string;
  title: string;
  location?: string;
  category: string;
  caption?: string;
  mediaType: 'VIDEO' | 'IMAGE';
  likesCount: number;
}

export interface CustomerPortalData {
  projectCode: string;
  projectName: string;
  customerName: string;
  projectCategory?: string;
  city?: string;
  siteAddress?: string;
  status: string;
  startDate?: string;
  targetCompletionDate?: string;
  overallProgressPercent: number;
  contractValue: number;
  totalPaidByCustomer: number;
  balancePending: number;
  stages: {
    id: string;
    stageOrder: number;
    name: string;
    description?: string;
    status: string;
    progressPercent: number;
  }[];
  payments: {
    id: string;
    paymentDate: string;
    amount: number;
    paymentMethod: string;
    referenceNumber?: string;
  }[];
  dailyUpdates: {
    id: string;
    reportDate: string;
    weather?: string;
    workSummary: string;
    workforceCount: number;
    photos: { id: string; fileName: string; caption?: string }[];
  }[];
}
