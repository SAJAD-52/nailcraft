import { getActiveAccessToken } from './supabaseService';
import type {
  AdminOverviewResponse,
  AdminUserRow,
  PublicSiteSettings,
} from '../../api/_adminSupport';

export type { AdminOverviewResponse, AdminUserRow, PublicSiteSettings };

export const ADMIN_EMAIL = 'said.cpge24@gmail.com';

export function isAdminAccount(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === ADMIN_EMAIL);
}

async function adminFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const token = await getActiveAccessToken();
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, {
    ...init,
    credentials: 'include',
    headers,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (HTTP ${res.status})`);
  }
  return data;
}

export interface UpdateSiteSettingsPayload {
  metaPixelId: string;
  metaCapiToken?: string;
  clearMetaCapiToken?: boolean;
  ga4Id: string;
  gtmId: string;
  tiktokPixelId: string;
  pinterestTagId: string;
  promoBannerEnabled: boolean;
  promoBannerText: string;
  freeTrialLimit: number;
  defaultBrandName: string;
}

export const AdminService = {
  fetchOverview(): Promise<AdminOverviewResponse> {
    return adminFetch<AdminOverviewResponse>('/api/admin/overview');
  },

  async fetchUsers(): Promise<AdminUserRow[]> {
    const res = await adminFetch<{ users: AdminUserRow[] }>('/api/admin/users');
    return res.users || [];
  },

  setUserProStatus(params: { userId?: string; email?: string; isPro: boolean }): Promise<{ ok: boolean; isPro: boolean }> {
    return adminFetch<{ ok: boolean; isPro: boolean }>('/api/admin/users/pro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  },

  saveSettings(payload: UpdateSiteSettingsPayload): Promise<{
    ok: boolean;
    supabaseSaved: boolean;
    settings: PublicSiteSettings & { hasMetaCapiToken: boolean; updatedAt: string };
  }> {
    return adminFetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
};
