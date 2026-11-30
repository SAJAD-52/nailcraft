import { DEFAULT_BEAUTY_PROFILE } from '../data/beautyCatalogs';
import { isSafeImageDataUrl } from '../data/canvasTemplates';
import {
  BeautyProfile,
  BeautySessionItem,
  CroppedPhotoMap,
  CroppedZoneKey,
  LookbookItem,
  LookOccasion,
  LookScopeType,
  SessionCategory,
  SessionRecurrence,
} from '../types/studio';
import { ensureSupabaseClient } from './supabaseService';

const LOCAL_BEAUTY_PROFILE_KEY = 'nailcraft_beauty_profile_v1';
const LOCAL_LOOKBOOK_KEY = 'nailcraft_lookbook_looks_v1';
const LOCAL_BEAUTY_SESSIONS_KEY = 'nailcraft_beauty_sessions_v1';

export const FREE_LOOKBOOK_LIMIT = 2;
export const FREE_SESSIONS_LIMIT = 2;

const CROPPED_ZONE_KEYS: CroppedZoneKey[] = ['neck', 'ear', 'hair', 'lips', 'eyes'];

function sanitizeCroppedPhotos(raw: unknown): CroppedPhotoMap {
  if (!raw || typeof raw !== 'object') return {};
  const input = raw as Record<string, unknown>;
  const out: CroppedPhotoMap = {};
  for (const key of CROPPED_ZONE_KEYS) {
    const val = input[key];
    if (typeof val === 'string' && isSafeImageDataUrl(val)) {
      out[key] = val;
    }
  }
  return out;
}

function sanitizeBeautyProfile(raw: unknown): BeautyProfile {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_BEAUTY_PROFILE, croppedPhotos: {} };
  const obj = raw as Partial<BeautyProfile>;
  return {
    skinUndertone: obj.skinUndertone || DEFAULT_BEAUTY_PROFILE.skinUndertone,
    preferredMetal: obj.preferredMetal || DEFAULT_BEAUTY_PROFILE.preferredMetal,
    naturalEyeColor:
      typeof obj.naturalEyeColor === 'string' && obj.naturalEyeColor.trim()
        ? obj.naturalEyeColor.trim().slice(0, 40)
        : DEFAULT_BEAUTY_PROFILE.naturalEyeColor,
    hairTone:
      typeof obj.hairTone === 'string' && obj.hairTone.trim()
        ? obj.hairTone.trim().slice(0, 40)
        : DEFAULT_BEAUTY_PROFILE.hairTone,
    hairTexture: obj.hairTexture || DEFAULT_BEAUTY_PROFILE.hairTexture,
    ringSizeEu:
      typeof obj.ringSizeEu === 'string' && obj.ringSizeEu.trim()
        ? obj.ringSizeEu.trim().slice(0, 12)
        : DEFAULT_BEAUTY_PROFILE.ringSizeEu,
    wristCm:
      typeof obj.wristCm === 'number' && Number.isFinite(obj.wristCm)
        ? Math.max(12, Math.min(24, obj.wristCm))
        : DEFAULT_BEAUTY_PROFILE.wristCm,
    croppedPhotos: sanitizeCroppedPhotos(obj.croppedPhotos),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : undefined,
  };
}

export const BeautyVaultService = {
  async loadBeautyProfile(userId?: string): Promise<BeautyProfile> {
    let localProfile = { ...DEFAULT_BEAUTY_PROFILE, croppedPhotos: {} as CroppedPhotoMap };
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(LOCAL_BEAUTY_PROFILE_KEY);
        if (raw) {
          localProfile = sanitizeBeautyProfile(JSON.parse(raw));
        }
      } catch {
        localProfile = { ...DEFAULT_BEAUTY_PROFILE, croppedPhotos: {} };
      }
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { data, error } = await sb
          .from('beauty_profiles')
          .select(
            'skin_undertone, preferred_metal, natural_eye_color, hair_tone, hair_texture, ring_size_eu, wrist_cm, cropped_photos, updated_at'
          )
          .eq('user_id', userId)
          .maybeSingle();

        if (!error && data) {
          const mapped = sanitizeBeautyProfile({
            skinUndertone: data.skin_undertone,
            preferredMetal: data.preferred_metal,
            naturalEyeColor: data.natural_eye_color,
            hairTone: data.hair_tone,
            hairTexture: data.hair_texture,
            ringSizeEu: data.ring_size_eu,
            wristCm: Number(data.wrist_cm) || 15.5,
            croppedPhotos: data.cropped_photos,
            updatedAt: data.updated_at,
          });
          if (typeof window !== 'undefined') {
            window.localStorage.setItem(LOCAL_BEAUTY_PROFILE_KEY, JSON.stringify(mapped));
          }
          return mapped;
        }
      }
    }

    return localProfile;
  },

  async saveBeautyProfile(
    profile: BeautyProfile,
    userId?: string
  ): Promise<{ profile: BeautyProfile; cloudSynced: boolean }> {
    const clean = sanitizeBeautyProfile({ ...profile, updatedAt: new Date().toISOString() });
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_BEAUTY_PROFILE_KEY, JSON.stringify(clean));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('beauty_profiles').upsert({
          user_id: userId,
          skin_undertone: clean.skinUndertone,
          preferred_metal: clean.preferredMetal,
          natural_eye_color: clean.naturalEyeColor,
          hair_tone: clean.hairTone,
          hair_texture: clean.hairTexture,
          ring_size_eu: clean.ringSizeEu,
          wrist_cm: clean.wristCm,
          cropped_photos: clean.croppedPhotos,
          updated_at: clean.updatedAt,
        });
        if (!error) {
          return { profile: clean, cloudSynced: true };
        }
      }
    }

    return { profile: clean, cloudSynced: false };
  },

  async loadLookbook(userId?: string): Promise<LookbookItem[]> {
    let localItems: LookbookItem[] = [];
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(LOCAL_LOOKBOOK_KEY);
        localItems = raw ? (JSON.parse(raw) as LookbookItem[]) : [];
      } catch {
        localItems = [];
      }
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { data, error } = await sb
          .from('lookbook_looks')
          .select(
            'id, title, occasion, look_type, nails_payload, jewelry_payload, hair_payload, lips_payload, eyes_payload, notes, created_at'
          )
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          const mapped: LookbookItem[] = data.map((row) => ({
            id: row.id,
            title: row.title,
            occasion: (row.occasion as LookOccasion) || 'Daily',
            lookType: (row.look_type as LookScopeType) || 'complete',
            nailsPayload: row.nails_payload || undefined,
            jewelryPayload: row.jewelry_payload || undefined,
            hairPayload: row.hair_payload || undefined,
            lipsPayload: row.lips_payload || undefined,
            eyesPayload: row.eyes_payload || undefined,
            notes: row.notes || '',
            createdAt: row.created_at,
          }));
          if (mapped.length > 0 || localItems.length === 0) {
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(LOCAL_LOOKBOOK_KEY, JSON.stringify(mapped));
            }
            return mapped;
          }
        }
      }
    }

    return localItems;
  },

  async saveLookbookItem(item: LookbookItem, userId?: string): Promise<LookbookItem[]> {
    const current = await this.loadLookbook(userId);
    const localNext = [item, ...current.filter((x) => x.id !== item.id)];
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_LOOKBOOK_KEY, JSON.stringify(localNext));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('lookbook_looks').insert({
          id: item.id,
          user_id: userId,
          title: item.title,
          occasion: item.occasion,
          look_type: item.lookType,
          nails_payload: item.nailsPayload ?? null,
          jewelry_payload: item.jewelryPayload ?? null,
          hair_payload: item.hairPayload ?? null,
          lips_payload: item.lipsPayload ?? null,
          eyes_payload: item.eyesPayload ?? null,
          notes: item.notes || '',
        });
        if (!error) {
          return this.loadLookbook(userId);
        }
      }
    }

    return localNext;
  },

  async deleteLookbookItem(id: string, userId?: string): Promise<LookbookItem[]> {
    const current = await this.loadLookbook(userId);
    const localNext = current.filter((x) => x.id !== id);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_LOOKBOOK_KEY, JSON.stringify(localNext));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('lookbook_looks').delete().eq('id', id).eq('user_id', userId);
        if (!error) {
          return localNext;
        }
      }
    }

    return localNext;
  },

  async loadBeautySessions(userId?: string): Promise<BeautySessionItem[]> {
    let localItems: BeautySessionItem[] = [];
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(LOCAL_BEAUTY_SESSIONS_KEY);
        localItems = raw ? (JSON.parse(raw) as BeautySessionItem[]) : [];
      } catch {
        localItems = [];
      }
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { data, error } = await sb
          .from('beauty_sessions')
          .select(
            'id, title, category, session_datetime, recurrence, linked_look_id, salon_name, notes, reminder_24h_enabled, created_at'
          )
          .eq('user_id', userId)
          .order('session_datetime', { ascending: true });

        if (!error && data) {
          const mapped: BeautySessionItem[] = data.map((row) => ({
            id: row.id,
            title: row.title,
            category: (row.category as SessionCategory) || 'nails',
            sessionDatetime: row.session_datetime,
            recurrence: (row.recurrence as SessionRecurrence) || 'once',
            linkedLookId: row.linked_look_id || null,
            salonName: row.salon_name || '',
            notes: row.notes || '',
            reminder24hEnabled: Boolean(row.reminder_24h_enabled),
            createdAt: row.created_at,
          }));
          if (mapped.length > 0 || localItems.length === 0) {
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(LOCAL_BEAUTY_SESSIONS_KEY, JSON.stringify(mapped));
            }
            return mapped;
          }
        }
      }
    }

    return localItems;
  },

  async saveBeautySession(item: BeautySessionItem, userId?: string): Promise<BeautySessionItem[]> {
    const current = await this.loadBeautySessions(userId);
    const localNext = [...current.filter((s) => s.id !== item.id), item].sort((a, b) =>
      a.sessionDatetime.localeCompare(b.sessionDatetime)
    );
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_BEAUTY_SESSIONS_KEY, JSON.stringify(localNext));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('beauty_sessions').insert({
          id: item.id,
          user_id: userId,
          title: item.title,
          category: item.category,
          session_datetime: item.sessionDatetime,
          recurrence: item.recurrence,
          linked_look_id: item.linkedLookId || null,
          salon_name: item.salonName || '',
          notes: item.notes || '',
          reminder_24h_enabled: item.reminder24hEnabled,
        });
        if (!error) {
          return this.loadBeautySessions(userId);
        }
      }
    }

    return localNext;
  },

  async deleteBeautySession(id: string, userId?: string): Promise<BeautySessionItem[]> {
    const current = await this.loadBeautySessions(userId);
    const localNext = current.filter((s) => s.id !== id);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCAL_BEAUTY_SESSIONS_KEY, JSON.stringify(localNext));
    }

    const sb = await ensureSupabaseClient();
    if (sb && userId) {
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session?.user?.id === userId) {
        const { error } = await sb.from('beauty_sessions').delete().eq('id', id).eq('user_id', userId);
        if (!error) {
          return localNext;
        }
      }
    }

    return localNext;
  },
};

/** Returns sessions occurring within the next 24 hours (0..24h from now) */
export function getSessionsWithin24Hours(sessions: BeautySessionItem[]): BeautySessionItem[] {
  const now = Date.now();
  const limit = now + 24 * 60 * 60 * 1000;
  return sessions.filter((s) => {
    if (!s.reminder24hEnabled) return false;
    const ms = new Date(s.sessionDatetime).getTime();
    return Number.isFinite(ms) && ms >= now - 15 * 60 * 1000 && ms <= limit;
  });
}

function formatIcsDateUtc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/** Downloads an RFC 5545 .ics calendar invite with a 24h prior VALARM */
export function downloadSessionIcs(session: BeautySessionItem, linkedLookTitle?: string): void {
  const start = new Date(session.sessionDatetime);
  if (Number.isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 60 * 60 * 1000);

  const descriptionParts = [
    `Routine: ${session.category}`,
    linkedLookTitle ? `Linked Look: ${linkedLookTitle}` : '',
    session.notes || '',
  ].filter(Boolean);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NailCraft Beauty Harmony//Planner//EN',
    'BEGIN:VEVENT',
    `UID:${session.id}@nailcraft.studio`,
    `DTSTAMP:${formatIcsDateUtc(new Date())}`,
    `DTSTART:${formatIcsDateUtc(start)}`,
    `DTEND:${formatIcsDateUtc(end)}`,
    `SUMMARY:${escapeIcsText(session.title)}`,
    session.salonName ? `LOCATION:${escapeIcsText(session.salonName)}` : '',
    descriptionParts.length ? `DESCRIPTION:${escapeIcsText(descriptionParts.join(' · '))}` : '',
    session.recurrence === 'biweekly'
      ? 'RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=12'
      : session.recurrence === 'monthly'
        ? 'RRULE:FREQ=MONTHLY;COUNT=12'
        : '',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`24h Beauty Reminder: ${session.title}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${session.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'beauty-session'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** High-Resolution PNG Technical Card generator for Hair / Jewelry / Lips / Eyes / Complete Look */
export function exportBeautyTechCardPng(params: {
  brandName: string;
  cardTitle: string;
  subtitle: string;
  swatches: Array<{ label: string; hex: string }>;
  rows: Array<{ label: string; value: string }>;
  footerNote?: string;
  fileName: string;
  watermarked?: boolean;
}): void {
  const width = 1120;
  const height = 740;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Ivory Luxury Paper Background
  ctx.fillStyle = '#FAF8F7';
  ctx.fillRect(0, 0, width, height);

  // Subtle top gold accent rule
  ctx.fillStyle = '#C5A267';
  ctx.fillRect(48, 36, width - 96, 3);

  // Inner editorial frame
  ctx.strokeStyle = '#DFD5D2';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 52, width - 96, height - 104);

  // Brand + Title
  ctx.fillStyle = '#8C3B4D';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(params.brandName.toUpperCase(), 88, 108);

  ctx.fillStyle = '#1E1818';
  ctx.font = '600 38px Georgia, serif';
  ctx.fillText(params.cardTitle, 88, 158);

  ctx.fillStyle = '#6B5E5B';
  ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(params.subtitle, 88, 192);

  // Swatch Strip
  let sx = 88;
  const sy = 228;
  for (const sw of params.swatches.slice(0, 5)) {
    ctx.fillStyle = sw.hex;
    ctx.beginPath();
    ctx.arc(sx + 24, sy + 24, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,24,24,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#1E1818';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sw.label.slice(0, 18), sx + 60, sy + 20);
    ctx.fillStyle = '#6B5E5B';
    ctx.font = '500 12px monospace';
    ctx.fillText(sw.hex.toUpperCase(), sx + 60, sy + 38);
    sx += 190;
  }

  // Divider
  ctx.strokeStyle = '#E5DDDB';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(88, 304);
  ctx.lineTo(width - 88, 304);
  ctx.stroke();

  // Spec Rows
  let ry = 352;
  for (const row of params.rows.slice(0, 6)) {
    ctx.fillStyle = '#6B5E5B';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row.label, 88, ry);

    ctx.fillStyle = '#1E1818';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row.value.slice(0, 66), 340, ry);

    ctx.strokeStyle = '#EFE8E6';
    ctx.beginPath();
    ctx.moveTo(88, ry + 18);
    ctx.lineTo(width - 88, ry + 18);
    ctx.stroke();
    ry += 52;
  }

  if (params.footerNote) {
    ctx.fillStyle = '#8C3B4D';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(params.footerNote.slice(0, 95), 88, height - 80);
  }

  if (params.watermarked) {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-0.38);
    ctx.fillStyle = 'rgba(140, 59, 77, 0.14)';
    ctx.font = '600 28px Georgia, serif';
    ctx.textAlign = 'center';
    for (let y = -360; y <= 360; y += 160) {
      for (let x = -520; x <= 520; x += 420) {
        ctx.fillText('Made with NailCraft Studio', x, y);
      }
    }
    ctx.restore();
  }

  const link = document.createElement('a');
  link.download = params.fileName;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
