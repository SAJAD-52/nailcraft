import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { isSafeImageDataUrl } from '../data/canvasTemplates';
import {
  CustomCanvasTemplate,
  NailEventItem,
  PressOnProfile,
  ProFeatureKey,
  SavedDesign,
  UserCustomCanvases,
  UserSession,
} from '../types/studio';
import { FeatureUsageMap } from './usageTracker';

const buildSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const buildSupabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

let runtimeSupabaseUrl = buildSupabaseUrl;
let runtimeSupabaseAnonKey = buildSupabaseAnonKey;
let runtimeSupabaseAdminConfigured = false;
let runtimeConfigPromise: Promise<SupabaseClient | null> | null = null;

export const isSupabaseConfigured = Boolean(buildSupabaseUrl && buildSupabaseAnonKey);

let client: SupabaseClient | null = null;
// Server Bearer token held strictly in JS memory (never localStorage/sessionStorage)
let memoryAuthToken: string | null = null;

export function getAuthToken(): string | null {
  return memoryAuthToken;
}

export async function getActiveAccessToken(): Promise<string | null> {
  if (memoryAuthToken) return memoryAuthToken;
  const sb = await ensureSupabaseClient();
  if (sb) {
    const { data } = await sb.auth.getSession();
    if (data.session?.access_token) return data.session.access_token;
  }
  return null;
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!runtimeSupabaseUrl || !runtimeSupabaseAnonKey) return null;
  if (!client) {
    client = createClient(runtimeSupabaseUrl, runtimeSupabaseAnonKey);
  }
  return client;
}

export async function ensureSupabaseClient(): Promise<SupabaseClient | null> {
  if (runtimeConfigPromise) return runtimeConfigPromise;

  runtimeConfigPromise = (async () => {
    try {
      const res = await fetch('/api/config', { credentials: 'include' });
      if (res.ok) {
        const cfg = await parseJsonResponse<{
          supabaseUrl?: string;
          supabaseAnonKey?: string;
          supabaseAdminConfigured?: boolean;
        }>(res);
        runtimeSupabaseAdminConfigured = Boolean(cfg?.supabaseAdminConfigured);
        if (!runtimeSupabaseUrl && cfg?.supabaseUrl) {
          runtimeSupabaseUrl = cfg.supabaseUrl.trim();
        }
        if (!runtimeSupabaseAnonKey && cfg?.supabaseAnonKey) {
          runtimeSupabaseAnonKey = cfg.supabaseAnonKey.trim();
        }
      }
    } catch {
      // Ignore config fetch failure
    }
    return getSupabaseClient();
  })();

  return runtimeConfigPromise;
}

const LEGACY_PRO_GUEST_KEY = 'nailcraft_guest_pro_v1';
const LOCAL_WARDROBE_KEY = 'nailcraft_wardrobe_v1';
const LOCAL_EVENTS_KEY = 'nailcraft_events_v1';
const LOCAL_PRESSON_KEY = 'nailcraft_presson_v1';
const LOCAL_CUSTOM_CANVAS_KEY = 'nailcraft_custom_canvases_v1';

function sanitizeCustomTemplate(raw: unknown): CustomCanvasTemplate | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Partial<CustomCanvasTemplate>;
  if (!isSafeImageDataUrl(obj.photoDataUrl)) return undefined;
  if (!obj.photoTransform || !obj.anchors || typeof obj.anchors !== 'object') return undefined;
  return {
    photoDataUrl: obj.photoDataUrl,
    photoTransform: {
      scale: Number(obj.photoTransform.scale) || 1,
      offsetX: Number(obj.photoTransform.offsetX) || 0,
      offsetY: Number(obj.photoTransform.offsetY) || 0,
      rotation: Number(obj.photoTransform.rotation) || 0,
    },
    anchors: obj.anchors,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

async function parseJsonResponse<T>(res: Response): Promise<T | null> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.toLowerCase().includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const DEFAULT_PRESSON_PROFILE: PressOnProfile = {
  pixelsPerMm: 3.78,
  leftMm: { thumb: 16.5, index: 13.0, middle: 14.0, ring: 13.0, pinky: 10.0 },
  rightMm: { thumb: 16.5, index: 13.0, middle: 14.0, ring: 13.0, pinky: 10.0 },
};

export interface AuthResult {
  session: UserSession | null;
  error?: string;
}

export interface SessionRestoreResult {
  session: UserSession | null;
  paidPro: boolean;
}

export interface VerifiedTestimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
}

function computeIsProFromProfile(profile: {
  is_pro?: boolean | null;
  subscription_status?: string | null;
  past_due_since?: string | null;
} | null): boolean {
  if (!profile) return false;
  const status = (profile.subscription_status || '').toLowerCase();
  if (status === 'canceled' || status === 'unpaid' || status === 'incomplete_expired') {
    return false;
  }
  if (status === 'past_due') {
    if (!profile.is_pro) return false;
    if (profile.past_due_since) {
      const elapsed = Date.now() - new Date(profile.past_due_since).getTime();
      if (Number.isFinite(elapsed) && elapsed > 3 * 24 * 60 * 60 * 1000) {
        return false;
      }
    }
    return true;
  }
  return Boolean(profile.is_pro || status === 'trialing' || status === 'active');
}

export const SupabaseService = {
  async restoreSession(): Promise<SessionRestoreResult> {
    if (typeof window !== 'undefined') {
      // Remove any legacy unverified client-side Pro flag
      window.localStorage.removeItem(LEGACY_PRO_GUEST_KEY);
    }

    const sb = await ensureSupabaseClient();
    if (sb) {
      const { data } = await sb.auth.getSession();
      const user = data.session?.user;
      if (user) {
        let profile: {
          display_name?: string | null;
          is_pro?: boolean | null;
          subscription_status?: string | null;
          past_due_since?: string | null;
          trial_end?: string | null;
          trial_used?: boolean | null;
          stripe_subscription_id?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean | null;
        } | null = null;

        const fullRes = await sb
          .from('profiles')
          .select(
            'display_name, is_pro, subscription_status, past_due_since, trial_end, trial_used, stripe_subscription_id, current_period_end, cancel_at_period_end'
          )
          .eq('id', user.id)
          .maybeSingle();

        if (!fullRes.error) {
          profile = fullRes.data;
        } else {
          const richRes = await sb
            .from('profiles')
            .select(
              'display_name, is_pro, subscription_status, past_due_since, trial_end, trial_used, stripe_subscription_id, current_period_end'
            )
            .eq('id', user.id)
            .maybeSingle();

          if (!richRes.error) {
            profile = richRes.data;
          } else {
            const basicRes = await sb
              .from('profiles')
              .select('display_name, is_pro, subscription_status')
              .eq('id', user.id)
              .maybeSingle();
            profile = basicRes.data;
          }
        }

        const subStatus = profile?.subscription_status || (profile?.is_pro ? 'active' : 'free');
        const isPro = computeIsProFromProfile(profile);

        return {
          session: {
            id: user.id,
            email: user.email || '',
            displayName: profile?.display_name || user.email?.split('@')[0] || 'Studio Member',
            isPro,
            subscriptionStatus: subStatus,
            trialEnd: profile?.trial_end ?? null,
            trialUsed: Boolean(profile?.trial_used || profile?.stripe_subscription_id),
            currentPeriodEnd: profile?.current_period_end ?? null,
            cancelAtPeriodEnd: Boolean(profile?.cancel_at_period_end),
            isDemo: false,
          },
          paidPro: isPro,
        };
      }
    }

    try {
      const headers: Record<string, string> = {};
      if (memoryAuthToken) {
        headers.Authorization = `Bearer ${memoryAuthToken}`;
      }
      const res = await fetch('/api/auth/me', {
        credentials: 'include',
        headers,
      });
      if (res.ok) {
        const data = await parseJsonResponse<{ user?: UserSession | null; paidPro?: boolean }>(res);
        if (data) {
          return {
            session: data.user || null,
            paidPro: Boolean(data.user?.isPro || data.paidPro),
          };
        }
      }
    } catch {
      // Ignore network errors
    }

    return { session: null, paidPro: false };
  },

  async register(displayName: string, email: string, password: string): Promise<AuthResult> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = displayName.trim();
    const sb = await ensureSupabaseClient();

    if (sb && !runtimeSupabaseAdminConfigured) {
      const { data, error } = await sb.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { display_name: cleanName || cleanEmail.split('@')[0] } },
      });
      if (error || !data.user) {
        const msg = error?.message || 'Registration failed.';
        if (/rate limit/i.test(msg)) {
          return {
            session: null,
            error:
              'Supabase email limit reached because "Confirm email" is still ON in your Supabase project. Open Supabase Dashboard → Authentication → Providers → Email, turn OFF "Confirm email" and click Save (or add SUPABASE_SERVICE_ROLE_KEY to Vercel).',
          };
        }
        return { session: null, error: msg };
      }
      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return { session: null, error: 'An account with this email already exists. Please sign in.' };
      }

      let activeSession = data.session;
      if (!activeSession) {
        const signInAttempt = await sb.auth.signInWithPassword({ email: cleanEmail, password });
        if (signInAttempt.data?.session) {
          activeSession = signInAttempt.data.session;
        } else {
          return {
            session: null,
            error:
              'Instant signup requires disabling "Confirm email" in Supabase Dashboard (Authentication → Providers → Email) or adding SUPABASE_SERVICE_ROLE_KEY on the server.',
          };
        }
      }

      await sb
        .from('profiles')
        .update({
          display_name: cleanName || cleanEmail.split('@')[0],
        })
        .eq('id', data.user.id);
      return {
        session: {
          id: data.user.id,
          email: cleanEmail,
          displayName: cleanName || cleanEmail.split('@')[0],
          isPro: false,
          isDemo: false,
        },
      };
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ displayName: cleanName, email: cleanEmail, password }),
      });
      const data = await parseJsonResponse<{
        token?: string;
        user?: UserSession;
        error?: string;
        supabaseSession?: { access_token: string; refresh_token: string };
      }>(res);
      if (!res.ok || !data?.token || !data?.user) {
        return {
          session: null,
          error: data?.error || `Unable to create account (HTTP ${res.status}).`,
        };
      }
      if (sb && data.supabaseSession?.access_token && data.supabaseSession?.refresh_token) {
        await sb.auth.setSession(data.supabaseSession);
      }
      memoryAuthToken = data.token;
      return { session: data.user };
    } catch {
      return { session: null, error: 'Unable to reach authentication server. Please try again.' };
    }
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    const cleanEmail = email.trim().toLowerCase();
    const sb = await ensureSupabaseClient();

    if (sb) {
      const { data, error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
      if (error || !data.user) {
        return { session: null, error: error?.message || 'Invalid email or password.' };
      }
      let profile: {
        display_name?: string | null;
        is_pro?: boolean | null;
        subscription_status?: string | null;
        past_due_since?: string | null;
        trial_end?: string | null;
        trial_used?: boolean | null;
        stripe_subscription_id?: string | null;
        current_period_end?: string | null;
        cancel_at_period_end?: boolean | null;
      } | null = null;

      const fullRes = await sb
        .from('profiles')
        .select(
          'display_name, is_pro, subscription_status, past_due_since, trial_end, trial_used, stripe_subscription_id, current_period_end, cancel_at_period_end'
        )
        .eq('id', data.user.id)
        .maybeSingle();

      if (!fullRes.error) {
        profile = fullRes.data;
      } else {
        const richRes = await sb
          .from('profiles')
          .select(
            'display_name, is_pro, subscription_status, past_due_since, trial_end, trial_used, stripe_subscription_id, current_period_end'
          )
          .eq('id', data.user.id)
          .maybeSingle();

        if (!richRes.error) {
          profile = richRes.data;
        } else {
          const basicRes = await sb
            .from('profiles')
            .select('display_name, is_pro, subscription_status')
            .eq('id', data.user.id)
            .maybeSingle();
          profile = basicRes.data;
        }
      }

      const subStatus = profile?.subscription_status || (profile?.is_pro ? 'active' : 'free');
      const isPro = computeIsProFromProfile(profile);

      return {
        session: {
          id: data.user.id,
          email: cleanEmail,
          displayName: profile?.display_name || cleanEmail.split('@')[0],
          isPro,
          subscriptionStatus: subStatus,
          trialEnd: profile?.trial_end ?? null,
          trialUsed: Boolean(profile?.trial_used || profile?.stripe_subscription_id),
          currentPeriodEnd: profile?.current_period_end ?? null,
          cancelAtPeriodEnd: Boolean(profile?.cancel_at_period_end),
          isDemo: false,
        },
      };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const data = await parseJsonResponse<{ token?: string; user?: UserSession; error?: string }>(res);
      if (!res.ok || !data?.token || !data?.user) {
        return {
          session: null,
          error: data?.error || `Invalid email or password.`,
        };
      }
      memoryAuthToken = data.token;
      return { session: data.user };
    } catch {
      return { session: null, error: 'Unable to reach authentication server. Please try again.' };
    }
  },

  async signOut(): Promise<void> {
    memoryAuthToken = null;
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
    } catch {
      // Ignore network errors
    }
    const sb = await ensureSupabaseClient();
    if (sb) {
      await sb.auth.signOut();
    }
  },

  async deleteAccount(): Promise<{ ok: boolean; error?: string }> {
    const token = await getActiveAccessToken();
    const headers: Record<string, string> = {
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        credentials: 'include',
        headers,
      });
      const data = await parseJsonResponse<{ ok?: boolean; error?: string }>(res);
      if (!res.ok || !data?.ok) {
        return {
          ok: false,
          error: data?.error || `Unable to delete account (HTTP ${res.status}).`,
        };
      }
    } catch {
      return { ok: false, error: 'Unable to reach server to delete account.' };
    }

    memoryAuthToken = null;
    if (typeof window !== 'undefined') {
      const keysToClear = [
        LEGACY_PRO_GUEST_KEY,
        LOCAL_WARDROBE_KEY,
        LOCAL_EVENTS_KEY,
        LOCAL_PRESSON_KEY,
        LOCAL_CUSTOM_CANVAS_KEY,
        'nailcraft_beauty_profile_v1',
        'nailcraft_lookbook_looks_v1',
        'nailcraft_beauty_sessions_v1',
        'nailcraft_signature_perfume_v1',
        'nailcraft_reading_shelf_v1',
      ];
      for (const k of keysToClear) {
        window.localStorage.removeItem(k);
      }
    }
    const sb = await ensureSupabaseClient();
    if (sb) {
      await sb.auth.signOut();
    }
    return { ok: true };
  },

  subscribeAuthChanges(onChange: () => void): () => void {
    let unsubscribed = false;
    let unsubscribeInner: (() => void) | undefined;

    void ensureSupabaseClient().then((sb) => {
      if (unsubscribed || !sb) return;
      const { data } = sb.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          onChange();
        }
      });
      unsubscribeInner = () => data.subscription.unsubscribe();
    });

    return () => {
      unsubscribed = true;
      unsubscribeInner?.();
    };
  },

  async syncFeatureUsage(_userId: string | undefined, _feature: ProFeatureKey, _usesCount: number): Promise<void> {
    // Client writes to public.feature_usage are revoked by 001_lock_entitlements.sql.
    // Trial counts remain tracked locally until server-backed metering is configured.
  },

  async loadRemoteUsage(userId: string | undefined): Promise<Partial<FeatureUsageMap> | null> {
    const sb = await ensureSupabaseClient();
    if (!sb || !userId) return null;
    const { data: sessionData } = await sb.auth.getSession();
    if (sessionData.session?.user?.id !== userId) return null;
    const { data, error } = await sb
      .from('feature_usage')
      .select('feature_key, uses_count')
      .eq('user_id', userId);
    if (error || !data) return null;
    const map: Partial<FeatureUsageMap> = {};
    for (const row of data) {
      map[row.feature_key as ProFeatureKey] = row.uses_count;
    }
    return map;
  },

  async loadSavedDesigns(userId?: string): Promise<SavedDesign[]> {
    let localItems: SavedDesign[] = [];
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(LOCAL_WARDROBE_KEY);
        localItems = raw ? (JSON.parse(raw) as SavedDesign[]) : [];
      } catch {
        localItems = [];
      }
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { data, error } = await sb
          .from('saved_designs')
          .select('id, title, occasion, design_payload, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });
        if (!error && data) {
          const mapped = data.map((row) => ({
            id: row.id,
            title: row.title,
            occasion: row.occasion || 'Custom',
            createdAt: row.created_at,
            state: row.design_payload,
          }));
          if (mapped.length > 0 || localItems.length === 0) {
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(LOCAL_WARDROBE_KEY, JSON.stringify(mapped));
            }
            return mapped;
          }
        }
      }
    }

    return localItems;
  },

  async saveDesign(design: SavedDesign, userId?: string): Promise<SavedDesign[]> {
    const current = await this.loadSavedDesigns(userId);
    const localNext = [design, ...current.filter((d) => d.id !== design.id)];
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_WARDROBE_KEY, JSON.stringify(localNext));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('saved_designs').insert({
          id: design.id,
          user_id: userId,
          title: design.title,
          occasion: design.occasion,
          design_payload: design.state,
        });
        if (!error) {
          return this.loadSavedDesigns(userId);
        }
      }
    }

    return localNext;
  },

  async deleteDesign(id: string, userId?: string): Promise<SavedDesign[]> {
    const current = await this.loadSavedDesigns(userId);
    const localNext = current.filter((d) => d.id !== id);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_WARDROBE_KEY, JSON.stringify(localNext));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('saved_designs').delete().eq('id', id).eq('user_id', userId);
        if (!error) {
          return localNext;
        }
      }
    }

    return localNext;
  },

  async loadEvents(userId?: string): Promise<NailEventItem[]> {
    let localItems: NailEventItem[] = [];
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(LOCAL_EVENTS_KEY);
        localItems = raw ? (JSON.parse(raw) as NailEventItem[]) : [];
      } catch {
        localItems = [];
      }
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { data, error } = await sb
          .from('nail_events')
          .select('id, title, event_date, occasion, refill_interval_days')
          .eq('user_id', userId)
          .order('event_date', { ascending: true });
        if (!error && data) {
          const mapped = data.map((row) => ({
            id: row.id,
            title: row.title,
            eventDate: row.event_date,
            occasion: row.occasion || 'Event',
            refillIntervalDays: row.refill_interval_days || 21,
          }));
          if (mapped.length > 0 || localItems.length === 0) {
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(mapped));
            }
            return mapped;
          }
        }
      }
    }

    return localItems;
  },

  async saveEvent(item: NailEventItem, userId?: string): Promise<NailEventItem[]> {
    const current = await this.loadEvents(userId);
    const localNext = [...current.filter((e) => e.id !== item.id), item].sort((a, b) =>
      a.eventDate.localeCompare(b.eventDate)
    );
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(localNext));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('nail_events').insert({
          id: item.id,
          user_id: userId,
          title: item.title,
          event_date: item.eventDate,
          occasion: item.occasion,
          refill_interval_days: item.refillIntervalDays,
        });
        if (!error) {
          return this.loadEvents(userId);
        }
      }
    }

    return localNext;
  },

  async deleteEvent(id: string, userId?: string): Promise<NailEventItem[]> {
    const current = await this.loadEvents(userId);
    const localNext = current.filter((e) => e.id !== id);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(localNext));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('nail_events').delete().eq('id', id).eq('user_id', userId);
        if (!error) {
          return localNext;
        }
      }
    }

    return localNext;
  },

  async loadPressOnProfile(userId?: string): Promise<PressOnProfile> {
    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { data, error } = await sb
          .from('press_on_profiles')
          .select('pixels_per_mm, sizes_json')
          .eq('user_id', userId)
          .maybeSingle();
        if (!error && data?.sizes_json) {
          return {
            pixelsPerMm: Number(data.pixels_per_mm) || 3.78,
            leftMm: data.sizes_json.leftMm || DEFAULT_PRESSON_PROFILE.leftMm,
            rightMm: data.sizes_json.rightMm || DEFAULT_PRESSON_PROFILE.rightMm,
          };
        }
      }
    }
    if (typeof window === 'undefined') return DEFAULT_PRESSON_PROFILE;
    try {
      const raw = window.localStorage.getItem(LOCAL_PRESSON_KEY);
      return raw ? (JSON.parse(raw) as PressOnProfile) : DEFAULT_PRESSON_PROFILE;
    } catch {
      return DEFAULT_PRESSON_PROFILE;
    }
  },

  async savePressOnProfile(profile: PressOnProfile, userId?: string): Promise<void> {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_PRESSON_KEY, JSON.stringify(profile));
    }
    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        await sb.from('press_on_profiles').upsert({
          user_id: userId,
          pixels_per_mm: profile.pixelsPerMm,
          sizes_json: { leftMm: profile.leftMm, rightMm: profile.rightMm },
          updated_at: new Date().toISOString(),
        });
      }
    }
  },

  async loadCustomCanvases(userId?: string): Promise<UserCustomCanvases> {
    let localCanvases: UserCustomCanvases = {};
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(LOCAL_CUSTOM_CANVAS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as UserCustomCanvases;
          localCanvases = {
            hand: sanitizeCustomTemplate(parsed.hand),
            foot: sanitizeCustomTemplate(parsed.foot),
          };
        }
      } catch {
        localCanvases = {};
      }
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { data, error } = await sb
          .from('user_canvas_photos')
          .select('hand_template, foot_template')
          .eq('user_id', userId)
          .maybeSingle();

        if (!error && data) {
          const remoteCanvases: UserCustomCanvases = {
            hand: sanitizeCustomTemplate(data.hand_template) || localCanvases.hand,
            foot: sanitizeCustomTemplate(data.foot_template) || localCanvases.foot,
          };
          if (typeof window !== 'undefined') {
            window.localStorage.setItem(LOCAL_CUSTOM_CANVAS_KEY, JSON.stringify(remoteCanvases));
          }
          return remoteCanvases;
        }
      }
    }

    return localCanvases;
  },

  async saveCustomCanvas(
    kind: 'hand' | 'foot',
    template: CustomCanvasTemplate | null,
    userId?: string
  ): Promise<{ canvases: UserCustomCanvases; cloudSynced: boolean; warning?: string }> {
    const cleanTemplate = template ? sanitizeCustomTemplate(template) : undefined;
    const current = await this.loadCustomCanvases(userId);
    const next: UserCustomCanvases = {
      ...current,
      [kind]: cleanTemplate,
    };

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_CUSTOM_CANVAS_KEY, JSON.stringify(next));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('user_canvas_photos').upsert({
          user_id: userId,
          hand_template: next.hand ?? null,
          foot_template: next.foot ?? null,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          return {
            canvases: next,
            cloudSynced: false,
            warning: error.message,
          };
        }
        return { canvases: next, cloudSynced: true };
      }
    }

    return { canvases: next, cloudSynced: false };
  },

  async loadVerifiedTestimonials(): Promise<VerifiedTestimonial[]> {
    const sb = await ensureSupabaseClient();
    if (!sb) return [];
    try {
      const { data, error } = await sb
        .from('testimonials')
        .select('id, quote, author, role')
        .eq('verified', true)
        .order('created_at', { ascending: false })
        .limit(6);
      if (error || !Array.isArray(data)) return [];
      return data
        .filter((row) => row && typeof row.quote === 'string' && typeof row.author === 'string')
        .map((row) => ({
          id: String(row.id),
          quote: String(row.quote),
          author: String(row.author),
          role: typeof row.role === 'string' ? row.role : '',
        }));
    } catch {
      return [];
    }
  },

  async submitLead(
    email: string,
    source: string,
    marketingConsent: boolean
  ): Promise<{ ok: boolean; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    const sb = await ensureSupabaseClient();
    if (sb) {
      try {
        const { error } = await sb.from('leads').insert({
          email: cleanEmail,
          source: source.trim() || 'press_on_guide',
          marketing_consent: Boolean(marketingConsent),
        });
        if (error) {
          return { ok: false, error: error.message };
        }
      } catch {
        return { ok: false, error: 'Unable to save request right now.' };
      }
    }
    return { ok: true };
  },
};
