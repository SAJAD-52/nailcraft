import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { NailEventItem, PressOnProfile, ProFeatureKey, SavedDesign, UserSession } from '../types/studio';
import { FeatureUsageMap } from './usageTracker';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}

const LOCAL_SESSION_KEY = 'nailcraft_demo_session_v1';
const LOCAL_WARDROBE_KEY = 'nailcraft_wardrobe_v1';
const LOCAL_EVENTS_KEY = 'nailcraft_events_v1';
const LOCAL_PRESSON_KEY = 'nailcraft_presson_v1';

export const DEFAULT_PRESSON_PROFILE: PressOnProfile = {
  pixelsPerMm: 3.78,
  leftMm: { thumb: 16.5, index: 13.0, middle: 14.0, ring: 13.0, pinky: 10.0 },
  rightMm: { thumb: 16.5, index: 13.0, middle: 14.0, ring: 13.0, pinky: 10.0 },
};

export const SupabaseService = {
  async getCurrentSession(): Promise<UserSession | null> {
    const sb = getSupabaseClient();
    if (sb) {
      const { data } = await sb.auth.getSession();
      const user = data.session?.user;
      if (!user) return null;

      const { data: profile } = await sb
        .from('profiles')
        .select('display_name, is_pro')
        .eq('id', user.id)
        .maybeSingle();

      return {
        id: user.id,
        email: user.email || '',
        displayName: profile?.display_name || user.email?.split('@')[0] || 'Studio Member',
        isPro: Boolean(profile?.is_pro),
        isDemo: false,
      };
    }

    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(LOCAL_SESSION_KEY);
      return raw ? (JSON.parse(raw) as UserSession) : null;
    } catch {
      return null;
    }
  },

  async signInOrRegister(email: string, password: string): Promise<{ session: UserSession | null; error?: string }> {
    const sb = getSupabaseClient();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { session: null, error: 'Please enter a valid email address.' };
    }

    if (sb) {
      const { data, error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) {
        const signUp = await sb.auth.signUp({ email: cleanEmail, password });
        if (signUp.error || !signUp.data.user) {
          return { session: null, error: signUp.error?.message || error.message };
        }
        const newSession: UserSession = {
          id: signUp.data.user.id,
          email: cleanEmail,
          displayName: cleanEmail.split('@')[0],
          isPro: false,
          isDemo: false,
        };
        return { session: newSession };
      }

      if (data.user) {
        const { data: profile } = await sb
          .from('profiles')
          .select('display_name, is_pro')
          .eq('id', data.user.id)
          .maybeSingle();

        return {
          session: {
            id: data.user.id,
            email: cleanEmail,
            displayName: profile?.display_name || cleanEmail.split('@')[0],
            isPro: Boolean(profile?.is_pro),
            isDemo: false,
          },
        };
      }
    }

    // Local demo auth fallback
    const existing = await this.getCurrentSession();
    const demoSession: UserSession = {
      id: existing?.id || `demo_${Date.now()}`,
      email: cleanEmail,
      displayName: cleanEmail.split('@')[0],
      isPro: existing?.isPro || false,
      isDemo: true,
    };
    window.localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(demoSession));
    return { session: demoSession };
  },

  async signOut(): Promise<void> {
    const sb = getSupabaseClient();
    if (sb) {
      await sb.auth.signOut();
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(LOCAL_SESSION_KEY);
    }
  },

  async setProStatus(userId: string | undefined, isPro: boolean): Promise<void> {
    const sb = getSupabaseClient();
    if (sb && userId) {
      await sb.from('profiles').upsert({
        id: userId,
        is_pro: isPro,
        subscription_status: isPro ? 'active' : 'free',
        updated_at: new Date().toISOString(),
      });
      return;
    }

    if (typeof window !== 'undefined') {
      const current = await this.getCurrentSession();
      if (current) {
        window.localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ ...current, isPro }));
      } else {
        window.localStorage.setItem(
          LOCAL_SESSION_KEY,
          JSON.stringify({
            id: 'demo_guest',
            email: 'guest@nailcraft.studio',
            displayName: 'Atelier Guest',
            isPro,
            isDemo: true,
          })
        );
      }
    }
  },

  async syncFeatureUsage(userId: string | undefined, feature: ProFeatureKey, usesCount: number): Promise<void> {
    const sb = getSupabaseClient();
    if (!sb || !userId) return;
    await sb.from('feature_usage').upsert(
      {
        user_id: userId,
        feature_key: feature,
        uses_count: usesCount,
        last_used_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,feature_key' }
    );
  },

  async loadRemoteUsage(userId: string | undefined): Promise<Partial<FeatureUsageMap> | null> {
    const sb = getSupabaseClient();
    if (!sb || !userId) return null;
    const { data } = await sb.from('feature_usage').select('feature_key, uses_count').eq('user_id', userId);
    if (!data) return null;
    const map: Partial<FeatureUsageMap> = {};
    for (const row of data) {
      map[row.feature_key as ProFeatureKey] = row.uses_count;
    }
    return map;
  },

  async loadSavedDesigns(userId?: string): Promise<SavedDesign[]> {
    const sb = getSupabaseClient();
    if (sb && userId) {
      const { data } = await sb
        .from('saved_designs')
        .select('id, title, occasion, design_payload, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (data) {
        return data.map((row) => ({
          id: row.id,
          title: row.title,
          occasion: row.occasion || 'Custom',
          createdAt: row.created_at,
          state: row.design_payload,
        }));
      }
    }
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(LOCAL_WARDROBE_KEY);
      return raw ? (JSON.parse(raw) as SavedDesign[]) : [];
    } catch {
      return [];
    }
  },

  async saveDesign(design: SavedDesign, userId?: string): Promise<SavedDesign[]> {
    const sb = getSupabaseClient();
    if (sb && userId) {
      await sb.from('saved_designs').insert({
        id: design.id,
        user_id: userId,
        title: design.title,
        occasion: design.occasion,
        design_payload: design.state,
      });
      return this.loadSavedDesigns(userId);
    }

    const current = await this.loadSavedDesigns();
    const next = [design, ...current];
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_WARDROBE_KEY, JSON.stringify(next));
    }
    return next;
  },

  async deleteDesign(id: string, userId?: string): Promise<SavedDesign[]> {
    const sb = getSupabaseClient();
    if (sb && userId) {
      await sb.from('saved_designs').delete().eq('id', id).eq('user_id', userId);
      return this.loadSavedDesigns(userId);
    }
    const current = await this.loadSavedDesigns();
    const next = current.filter((d) => d.id !== id);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_WARDROBE_KEY, JSON.stringify(next));
    }
    return next;
  },

  async loadEvents(userId?: string): Promise<NailEventItem[]> {
    const sb = getSupabaseClient();
    if (sb && userId) {
      const { data } = await sb
        .from('nail_events')
        .select('id, title, event_date, occasion, refill_interval_days')
        .eq('user_id', userId)
        .order('event_date', { ascending: true });
      if (data) {
        return data.map((row) => ({
          id: row.id,
          title: row.title,
          eventDate: row.event_date,
          occasion: row.occasion || 'Event',
          refillIntervalDays: row.refill_interval_days || 21,
        }));
      }
    }
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(LOCAL_EVENTS_KEY);
      return raw ? (JSON.parse(raw) as NailEventItem[]) : [];
    } catch {
      return [];
    }
  },

  async saveEvent(item: NailEventItem, userId?: string): Promise<NailEventItem[]> {
    const sb = getSupabaseClient();
    if (sb && userId) {
      await sb.from('nail_events').insert({
        id: item.id,
        user_id: userId,
        title: item.title,
        event_date: item.eventDate,
        occasion: item.occasion,
        refill_interval_days: item.refillIntervalDays,
      });
      return this.loadEvents(userId);
    }
    const current = await this.loadEvents();
    const next = [...current, item].sort((a, b) => a.eventDate.localeCompare(b.eventDate));
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(next));
    }
    return next;
  },

  async deleteEvent(id: string, userId?: string): Promise<NailEventItem[]> {
    const sb = getSupabaseClient();
    if (sb && userId) {
      await sb.from('nail_events').delete().eq('id', id).eq('user_id', userId);
      return this.loadEvents(userId);
    }
    const current = await this.loadEvents();
    const next = current.filter((e) => e.id !== id);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(next));
    }
    return next;
  },

  async loadPressOnProfile(userId?: string): Promise<PressOnProfile> {
    const sb = getSupabaseClient();
    if (sb && userId) {
      const { data } = await sb
        .from('press_on_profiles')
        .select('pixels_per_mm, sizes_json')
        .eq('user_id', userId)
        .maybeSingle();
      if (data?.sizes_json) {
        return {
          pixelsPerMm: Number(data.pixels_per_mm) || 3.78,
          leftMm: data.sizes_json.leftMm || DEFAULT_PRESSON_PROFILE.leftMm,
          rightMm: data.sizes_json.rightMm || DEFAULT_PRESSON_PROFILE.rightMm,
        };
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
    const sb = getSupabaseClient();
    if (sb && userId) {
      await sb.from('press_on_profiles').upsert({
        user_id: userId,
        pixels_per_mm: profile.pixelsPerMm,
        sizes_json: { leftMm: profile.leftMm, rightMm: profile.rightMm },
        updated_at: new Date().toISOString(),
      });
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_PRESSON_KEY, JSON.stringify(profile));
    }
  },
};
