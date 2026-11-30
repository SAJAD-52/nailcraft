import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Calendar,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  Download,
  Lock,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { JEWELRY_METALS, SKIN_UNDERTONE_TO_TONE_ID } from '../data/beautyCatalogs';
import { BeautyCopy } from '../i18n/beautyTranslations';
import { TranslationDict } from '../i18n/translations';
import {
  downloadSessionIcs,
  exportBeautyTechCardPng,
  FREE_LOOKBOOK_LIMIT,
  FREE_SESSIONS_LIMIT,
  getSessionsWithin24Hours,
} from '../services/beautyVaultService';
import { track } from '../services/track';
import {
  BeautyProfile,
  BeautySessionItem,
  EyeState,
  FingerId,
  HairState,
  HairTexture,
  JewelryMetal,
  JewelryState,
  LipsState,
  LookbookItem,
  LookOccasion,
  PressOnProfile,
  SessionCategory,
  SessionRecurrence,
  SkinUndertone,
  StudioDomainId,
  StudioState,
  UserSession,
} from '../types/studio';

interface BeautyVaultHubProps {
  initialTab?: 'lookbook' | 'beautyId' | 'planner';
  prefillSessionTitle?: string;
  session: UserSession | null;
  isPro: boolean;
  activeDomain: StudioDomainId;
  nailState: StudioState;
  jewelryState: JewelryState;
  hairState: HairState;
  lipsState: LipsState;
  eyeState: EyeState;
  beautyProfile: BeautyProfile;
  pressOnProfile: PressOnProfile;
  lookbook: LookbookItem[];
  sessions: BeautySessionItem[];
  copy: BeautyCopy;
  t: TranslationDict;
  onOpenAccount: () => void;
  onRequirePro: () => void;
  onSaveBeautyProfile: (next: BeautyProfile) => Promise<void>;
  onSaveLook: (params: { title: string; occasion: LookOccasion; scope: 'complete' | 'current' }) => Promise<void>;
  onLoadLook: (look: LookbookItem) => void;
  onDeleteLook: (id: string) => Promise<void>;
  onAddSession: (item: Omit<BeautySessionItem, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteSession: (id: string) => Promise<void>;
  onOpenPressOnSizer: () => void;
}

const FINGER_KEYS: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];

function defaultTomorrowDatetime(): string {
  const d = new Date(Date.now() + 20 * 60 * 60 * 1000); // 20h ahead by default so users can easily test 24h alert
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

export const BeautyVaultHub: React.FC<BeautyVaultHubProps> = ({
  initialTab = 'lookbook',
  prefillSessionTitle = '',
  session,
  isPro,
  activeDomain,
  nailState,
  jewelryState,
  hairState,
  lipsState,
  eyeState,
  beautyProfile,
  pressOnProfile,
  lookbook,
  sessions,
  copy,
  t,
  onOpenAccount,
  onRequirePro,
  onSaveBeautyProfile,
  onSaveLook,
  onLoadLook,
  onDeleteLook,
  onAddSession,
  onDeleteSession,
  onOpenPressOnSizer,
}) => {
  const [activeTab, setActiveTab] = useState<'lookbook' | 'beautyId' | 'planner'>(initialTab);

  // Lookbook state
  const [lookTitle, setLookTitle] = useState('');
  const [lookOccasion, setLookOccasion] = useState<LookOccasion>('Daily');
  const [lookScope, setLookScope] = useState<'complete' | 'current'>('complete');
  const [occasionFilter, setOccasionFilter] = useState<'All' | LookOccasion>('All');

  // Beauty ID local draft
  const [profileDraft, setProfileDraft] = useState<BeautyProfile>(beautyProfile);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  // Monthly Planner state
  const [sessionTitle, setSessionTitle] = useState(prefillSessionTitle);
  const [sessionCategory, setSessionCategory] = useState<SessionCategory>(
    prefillSessionTitle ? 'hair' : 'nails'
  );
  const [sessionDatetime, setSessionDatetime] = useState(defaultTomorrowDatetime);
  const [sessionRecurrence, setSessionRecurrence] = useState<SessionRecurrence>('once');
  const [linkedLookId, setLinkedLookId] = useState<string>('');
  const [salonName, setSalonName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [calendarCursor, setCalendarCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const urgentSessions = useMemo(() => getSessionsWithin24Hours(sessions), [sessions]);

  const filteredLooks = useMemo(
    () =>
      occasionFilter === 'All'
        ? lookbook
        : lookbook.filter((l) => l.occasion === occasionFilter),
    [lookbook, occasionFilter]
  );

  // Build monthly calendar matrix
  const calendarDays = useMemo(() => {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; isoDate?: string; sessionsCount: number }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, sessionsCount: 0 });
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    for (let d = 1; d <= daysInMonth; d++) {
      const isoDate = `${year}-${pad(month + 1)}-${pad(d)}`;
      const count = sessions.filter((s) => s.sessionDatetime.slice(0, 10) === isoDate).length;
      cells.push({ day: d, isoDate, sessionsCount: count });
    }
    return cells;
  }, [calendarCursor, sessions]);

  const handleSaveLookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro && lookbook.length >= FREE_LOOKBOOK_LIMIT) {
      onRequirePro();
      return;
    }
    if (!isPro && lookScope === 'complete' && lookbook.length >= FREE_LOOKBOOK_LIMIT) {
      onRequirePro();
      return;
    }
    const clean = lookTitle.trim() || `${copy.vault.lookbook.occasions[lookOccasion]} Harmony`;
    await onSaveLook({ title: clean, occasion: lookOccasion, scope: lookScope });
    setLookTitle('');
  };

  const handleExportCompleteCard = (look: LookbookItem) => {
    track('ExportClicked', { feature: isPro ? 'lookbook_card_hd' : 'lookbook_card_preview' });
    const swatches: Array<{ label: string; hex: string }> = [];
    const rows: Array<{ label: string; value: string }> = [];

    if (look.nailsPayload) {
      const n = look.nailsPayload.nails.middle;
      swatches.push({ label: copy.studioDomains.nails, hex: n.color });
      rows.push({
        label: copy.studioDomains.nails,
        value: `${n.brandLabel || n.color} · ${t.shapes[look.nailsPayload.shape]} · ${t.lengths[look.nailsPayload.length]}`,
      });
    }
    if (look.jewelryPayload) {
      const m = JEWELRY_METALS.find((x) => x.id === look.jewelryPayload?.metal) || JEWELRY_METALS[0];
      swatches.push({ label: copy.studioDomains.jewelry, hex: m.primary });
      rows.push({
        label: copy.studioDomains.jewelry,
        value: `${copy.jewelry.metals[look.jewelryPayload.metal]} · EU ${look.jewelryPayload.ringSizeEu}`,
      });
    }
    if (look.hairPayload) {
      swatches.push({ label: copy.studioDomains.hair, hex: look.hairPayload.shadeHex });
      rows.push({
        label: copy.studioDomains.hair,
        value: `${look.hairPayload.shadeName} · ${copy.hair.modes[look.hairPayload.mode]}`,
      });
    }
    if (look.lipsPayload) {
      swatches.push({ label: copy.studioDomains.lips, hex: look.lipsPayload.shadeHex });
      rows.push({
        label: copy.studioDomains.lips,
        value: `${look.lipsPayload.shadeName} · ${copy.lips.finishes[look.lipsPayload.finish]}`,
      });
    }
    if (look.eyesPayload) {
      swatches.push({ label: copy.studioDomains.eyes, hex: look.eyesPayload.lensHex });
      rows.push({
        label: copy.studioDomains.eyes,
        value: `${look.eyesPayload.lensShadeName} / ${copy.eyes.frameShapes[look.eyesPayload.sunglassesShape]}`,
      });
    }

    exportBeautyTechCardPng({
      brandName: nailState.brandName,
      cardTitle: look.title,
      subtitle: `${copy.vault.lookbook.occasions[look.occasion]} · ${copy.vault.lookbook.scopeComplete}`,
      swatches,
      rows,
      footerNote: `${nailState.brandName} · ${copy.privacyBadge}`,
      fileName: `beauty-look-${look.occasion.toLowerCase()}.png`,
      watermarked: !isPro,
    });
    if (!isPro) {
      onRequirePro();
    }
  };

  const handleSaveProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveBeautyProfile(profileDraft);
    setProfileSavedNotice(true);
    window.setTimeout(() => setProfileSavedNotice(false), 2600);
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      const target = urgentSessions[0] || sessions[0];
      new Notification(copy.vault.planner.urgentBannerTitle, {
        body: target
          ? `${target.title} · ${new Date(target.sessionDatetime).toLocaleString()}`
          : copy.vault.planner.urgentBannerBody,
      });
    }
  };

  const handleAddSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro && sessions.length >= FREE_SESSIONS_LIMIT) {
      onRequirePro();
      return;
    }
    if (!isPro && sessionRecurrence !== 'once') {
      onRequirePro();
      return;
    }
    const cleanTitle = sessionTitle.trim() || copy.vault.planner.categories[sessionCategory];
    const dt = new Date(sessionDatetime);
    const iso = Number.isNaN(dt.getTime()) ? new Date(Date.now() + 86400000).toISOString() : dt.toISOString();

    await onAddSession({
      title: cleanTitle,
      category: sessionCategory,
      sessionDatetime: iso,
      recurrence: sessionRecurrence,
      linkedLookId: linkedLookId || null,
      salonName: salonName.trim(),
      notes: '',
      reminder24hEnabled: true,
    });
    setSessionTitle('');
    setSalonName('');
  };

  const handleCopyReminder = async (item: BeautySessionItem, linkedLook?: LookbookItem) => {
    const dtStr = new Date(item.sessionDatetime).toLocaleString();
    const lines = [
      `${item.title} (${copy.vault.planner.categories[item.category]})`,
      `Date: ${dtStr}`,
      item.salonName ? `Salon: ${item.salonName}` : '',
      linkedLook ? `Look: ${linkedLook.title}` : '',
      linkedLook?.nailsPayload
        ? `Nails: ${linkedLook.nailsPayload.nails.middle.brandLabel || linkedLook.nailsPayload.nails.middle.color} (${t.shapes[linkedLook.nailsPayload.shape]})`
        : '',
    ].filter(Boolean);
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Header & Auth Sync Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E5DDDB]">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl text-[#1E1818] [text-wrap:balance]">
            {copy.vault.hubTitle}
          </h1>
          <p className="text-sm text-[#5C504E] max-w-2xl">{copy.vault.hubSubtitle}</p>
        </div>

        {/* 3-Tab Segmented Switcher */}
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-[#E5DDDB] self-start">
          {(['lookbook', 'beautyId', 'planner'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap min-h-[42px] ${
                activeTab === tab ? 'bg-[#8C3B4D] text-white' : 'text-[#5C504E] hover:text-[#1E1818]'
              }`}
            >
              {copy.vault.tabs[tab]}
            </button>
          ))}
        </div>
      </div>

      {/* Sign-In Sync Reminder for Guests */}
      {!session && (
        <div className="rounded-2xl border border-[#DFD5D2] bg-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 text-xs text-[#5C504E]">
            <UserCheck className="w-4 h-4 text-[#8C3B4D] shrink-0 mt-0.5" />
            <span>{copy.vault.signInPrompt}</span>
          </div>
          <button
            type="button"
            onClick={onOpenAccount}
            className="rounded-xl bg-[#1E1818] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#332A2A] whitespace-nowrap self-start sm:self-auto min-h-[40px]"
          >
            {copy.vault.signInBtn}
          </button>
        </div>
      )}

      {/* Urgent 24-Hour Smart Reminder Banner (visible across tabs whenever a session is <= 24h away) */}
      {urgentSessions.length > 0 && (
        <div className="rounded-2xl border border-[#8C3B4D]/40 bg-[#8C3B4D]/8 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <BellRing className="w-5 h-5 text-[#8C3B4D] shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs">
              <div className="font-semibold text-[#8C3B4D]">
                {copy.vault.planner.urgentBannerTitle} · {urgentSessions.length}
              </div>
              <div className="text-[#1E1818]">
                {urgentSessions.map((u) => `${u.title} (${new Date(u.sessionDatetime).toLocaleString()})`).join(' · ')}
              </div>
            </div>
          </div>
          {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
            <button
              type="button"
              onClick={handleRequestNotifications}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8C3B4D] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap self-start sm:self-auto min-h-[38px]"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{copy.vault.planner.enableAlertsBtn}</span>
            </button>
          )}
        </div>
      )}

      {/* TAB 1: MY LOOKBOOK / PORTFOLIO */}
      {activeTab === 'lookbook' && (
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
          {/* Save New Look Builder */}
          <form
            onSubmit={handleSaveLookSubmit}
            className="rounded-3xl border border-[#E5DDDB] bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-[#1E1818]">{copy.vault.lookbook.builderTitle}</h2>
              {!isPro && (
                <span className="font-mono-num text-[11px] text-[#8C3B4D]">
                  {lookbook.length}/{FREE_LOOKBOOK_LIMIT}
                </span>
              )}
            </div>

            <input
              type="text"
              value={lookTitle}
              onChange={(e) => setLookTitle(e.target.value)}
              placeholder={copy.vault.lookbook.lookTitlePlaceholder}
              className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3.5 py-2.5 text-xs text-[#1E1818] min-h-[42px]"
            />

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.vault.lookbook.occasionLabel}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['Daily', 'Work', 'Wedding', 'Evening'] as LookOccasion[]).map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setLookOccasion(occ)}
                    className={`rounded-xl py-2 text-xs font-medium border min-h-[38px] whitespace-nowrap ${
                      lookOccasion === occ
                        ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                        : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                    }`}
                  >
                    {copy.vault.lookbook.occasions[occ]}
                  </button>
                ))}
              </div>
            </div>

            {/* Complete 5-Studio vs Single Studio Scope */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FAF8F7] border border-[#E5DDDB]">
              <button
                type="button"
                onClick={() => setLookScope('complete')}
                className={`py-2 px-2 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                  lookScope === 'complete' ? 'bg-[#1E1818] text-white' : 'text-[#5C504E]'
                }`}
              >
                {copy.vault.lookbook.scopeComplete}
              </button>
              <button
                type="button"
                onClick={() => setLookScope('current')}
                className={`py-2 px-2 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                  lookScope === 'current' ? 'bg-[#1E1818] text-white' : 'text-[#5C504E]'
                }`}
              >
                {copy.studioDomains[activeDomain]}
              </button>
            </div>

            {/* Active Palette Preview */}
            <div className="flex items-center gap-2 pt-1 text-[11px] text-[#5C504E]">
              <span>{copy.vault.lookbook.includesLabel}:</span>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: nailState.nails.middle.color }} title="Nails" />
                <span className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: JEWELRY_METALS.find((m) => m.id === jewelryState.metal)?.primary }} title="Jewelry" />
                {lookScope === 'complete' && (
                  <>
                    <span className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: hairState.shadeHex }} title="Hair" />
                    <span className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: lipsState.shadeHex }} title="Lips" />
                    <span className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: eyeState.lensHex }} title="Eyes" />
                  </>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#8C3B4D] py-3 text-xs font-semibold text-white hover:bg-[#752E3E] min-h-[44px]"
            >
              {!isPro && lookbook.length >= FREE_LOOKBOOK_LIMIT
                ? `${copy.vault.lookbook.saveLookBtn} (Pro)`
                : copy.vault.lookbook.saveLookBtn}
            </button>

            {!isPro && (
              <p className="text-[11px] text-center text-[#6B5E5B]">{copy.vault.lookbook.freeQuotaNote}</p>
            )}
          </form>

          {/* Saved Looks Gallery */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Daily', 'Work', 'Wedding', 'Evening'] as const).map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasionFilter(occ)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium border whitespace-nowrap min-h-[38px] ${
                    occasionFilter === occ
                      ? 'bg-[#1E1818] text-white border-[#1E1818]'
                      : 'bg-white text-[#5C504E] border-[#E5DDDB] hover:border-[#8C3B4D]'
                  }`}
                >
                  {occ === 'All' ? copy.vault.lookbook.filterAll : copy.vault.lookbook.occasions[occ]}
                </button>
              ))}
            </div>

            {filteredLooks.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#DFD5D2] bg-white/80 p-10 text-center space-y-2">
                <Sparkles className="w-6 h-6 text-[#8C3B4D] mx-auto" />
                <h3 className="font-display text-xl text-[#1E1818]">{copy.vault.lookbook.emptyTitle}</h3>
                <p className="text-xs text-[#5C504E] max-w-md mx-auto leading-relaxed">
                  {copy.vault.lookbook.emptySubtitle}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLooks.map((look) => (
                  <article
                    key={look.id}
                    className="rounded-3xl border border-[#E5DDDB] bg-white p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-[#6B5E5B]">
                            <span>{copy.vault.lookbook.occasions[look.occasion]}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{new Date(look.createdAt).toLocaleDateString()}</span>
                          </div>
                          <h3 className="font-display text-xl text-[#1E1818] mt-0.5">{look.title}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteLook(look.id)}
                          aria-label={copy.vault.lookbook.deleteLook}
                          className="p-2 rounded-lg text-[#6B5E5B] hover:text-[#8C3B4D] hover:bg-[#FAF8F7]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Multi-Studio Swatch Summary */}
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#5C504E]">
                        {look.nailsPayload && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: look.nailsPayload.nails.middle.color }} />
                            <span>{copy.studioDomains.nails}</span>
                          </span>
                        )}
                        {look.jewelryPayload && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: JEWELRY_METALS.find((m) => m.id === look.jewelryPayload?.metal)?.primary }} />
                            <span>{copy.studioDomains.jewelry}</span>
                          </span>
                        )}
                        {look.hairPayload && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: look.hairPayload.shadeHex }} />
                            <span>{copy.studioDomains.hair}</span>
                          </span>
                        )}
                        {look.lipsPayload && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: look.lipsPayload.shadeHex }} />
                            <span>{copy.studioDomains.lips}</span>
                          </span>
                        )}
                        {look.eyesPayload && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: look.eyesPayload.lensHex }} />
                            <span>{copy.studioDomains.eyes}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-[#EFE8E6]">
                      <button
                        type="button"
                        onClick={() => onLoadLook(look)}
                        className="flex-1 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] py-2 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] min-h-[38px]"
                      >
                        {copy.vault.lookbook.loadIntoStudios}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportCompleteCard(look)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8C3B4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#752E3E] min-h-[38px] whitespace-nowrap"
                      >
                        {isPro ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-[#E3C58E]" />}
                        <span>{copy.vault.lookbook.exportLookCard}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MY BEAUTY ID */}
      {activeTab === 'beautyId' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveProfileSubmit}
            className="lg:col-span-7 rounded-3xl border border-[#E5DDDB] bg-white p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-2xl text-[#1E1818]">{copy.vault.beautyId.title}</h2>
              <p className="text-xs text-[#6B5E5B] mt-1">{copy.vault.beautyId.subtitle}</p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.vault.beautyId.undertoneLabel}</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(Object.keys(SKIN_UNDERTONE_TO_TONE_ID) as SkinUndertone[]).map((ut) => (
                  <button
                    key={ut}
                    type="button"
                    onClick={() => setProfileDraft((p) => ({ ...p, skinUndertone: ut }))}
                    className={`rounded-xl px-3 py-2.5 text-xs font-medium border text-start min-h-[40px] ${
                      profileDraft.skinUndertone === ut
                        ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                        : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                    }`}
                  >
                    {copy.vault.beautyId.undertones[ut]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.vault.beautyId.metalLabel}</div>
              <div className="grid grid-cols-3 gap-2">
                {JEWELRY_METALS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setProfileDraft((p) => ({ ...p, preferredMetal: m.id as JewelryMetal }))}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium min-h-[42px] ${
                      profileDraft.preferredMetal === m.id
                        ? 'border-[#8C3B4D] bg-[#8C3B4D]/8 text-[#1E1818]'
                        : 'border-[#E5DDDB] bg-white text-[#5C504E]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: m.primary }}
                    />
                    <span className="truncate">{copy.jewelry.metals[m.id]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1.5">
                <span className="font-semibold text-[#1E1818]">{copy.vault.beautyId.eyeColorLabel}</span>
                <input
                  type="text"
                  value={profileDraft.naturalEyeColor}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, naturalEyeColor: e.target.value }))}
                  className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3 py-2.5 text-xs text-[#1E1818]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="font-semibold text-[#1E1818]">{copy.vault.beautyId.hairToneLabel}</span>
                <input
                  type="text"
                  value={profileDraft.hairTone}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, hairTone: e.target.value }))}
                  className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3 py-2.5 text-xs text-[#1E1818]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="font-semibold text-[#1E1818]">{copy.vault.beautyId.hairTextureLabel}</span>
                <select
                  value={profileDraft.hairTexture}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, hairTexture: e.target.value as HairTexture }))}
                  className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3 py-2.5 text-xs text-[#1E1818]"
                >
                  {(['straight', 'wavy', 'curly', 'coily'] as HairTexture[]).map((tx) => (
                    <option key={tx} value={tx}>
                      {copy.hair.textures[tx]}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1.5">
                  <span className="font-semibold text-[#1E1818]">{copy.vault.beautyId.ringSizeLabel}</span>
                  <input
                    type="text"
                    value={profileDraft.ringSizeEu}
                    onChange={(e) => setProfileDraft((p) => ({ ...p, ringSizeEu: e.target.value }))}
                    className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3 py-2.5 text-xs font-mono-num text-[#1E1818]"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="font-semibold text-[#1E1818]">{copy.vault.beautyId.wristLabel}</span>
                  <input
                    type="number"
                    step={0.5}
                    min={12}
                    max={22}
                    value={profileDraft.wristCm}
                    onChange={(e) => setProfileDraft((p) => ({ ...p, wristCm: Number(e.target.value) || 15.5 }))}
                    className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3 py-2.5 text-xs font-mono-num text-[#1E1818]"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="rounded-xl bg-[#8C3B4D] px-6 py-3 text-xs font-semibold text-white hover:bg-[#752E3E] min-h-[44px]"
              >
                {copy.vault.beautyId.saveProfileBtn}
              </button>
              {profileSavedNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <Check className="w-4 h-4" />
                  <span>{copy.vault.beautyId.savedNotice}</span>
                </span>
              )}
            </div>
          </form>

          {/* 10 Press-On Nail Sizes Card */}
          <div className="lg:col-span-5 rounded-3xl border border-[#E5DDDB] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl text-[#1E1818]">{copy.vault.beautyId.pressOnSummaryTitle}</h3>
              {!isPro && <Crown className="w-4 h-4 text-[#C5A267]" />}
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="font-semibold text-[#8C3B4D]">{t.pressOn.leftHand}</div>
                <div className="divide-y divide-[#EFE8E6] border-y border-[#EFE8E6]">
                  {FINGER_KEYS.map((fk) => (
                    <div key={fk} className="py-1.5 flex justify-between">
                      <span className="text-[#5C504E]">{t.fingers[fk]}</span>
                      <span className="font-mono-num font-semibold text-[#1E1818] tabular-nums">
                        {pressOnProfile.leftMm[fk].toFixed(1)} mm
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-semibold text-[#8C3B4D]">{t.pressOn.rightHand}</div>
                <div className="divide-y divide-[#EFE8E6] border-y border-[#EFE8E6]">
                  {FINGER_KEYS.map((fk) => (
                    <div key={fk} className="py-1.5 flex justify-between">
                      <span className="text-[#5C504E]">{t.fingers[fk]}</span>
                      <span className="font-mono-num font-semibold text-[#1E1818] tabular-nums">
                        {pressOnProfile.rightMm[fk].toFixed(1)} mm
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenPressOnSizer}
              className="w-full rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] min-h-[42px]"
            >
              {copy.vault.beautyId.openSizerBtn}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: MONTHLY SESSION PLANNER & 24H REMINDERS */}
      {activeTab === 'planner' && (
        <div className="grid grid-cols-1 lg:grid-cols-[370px_minmax(0,1fr)] gap-6 items-start">
          {/* Schedule Session Form */}
          <form
            onSubmit={handleAddSessionSubmit}
            className="rounded-3xl border border-[#E5DDDB] bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-[#1E1818]">{copy.vault.planner.newSessionTitle}</h2>
              {!isPro && (
                <span className="font-mono-num text-[11px] text-[#8C3B4D]">
                  {sessions.length}/{FREE_SESSIONS_LIMIT}
                </span>
              )}
            </div>

            <input
              type="text"
              value={sessionTitle}
              onChange={(e) => setSessionTitle(e.target.value)}
              placeholder={copy.vault.planner.sessionTitlePlaceholder}
              className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3.5 py-2.5 text-xs text-[#1E1818] min-h-[42px]"
            />

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.vault.planner.categoryLabel}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['nails', 'makeup', 'hair', 'skincare'] as SessionCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSessionCategory(cat)}
                    className={`rounded-xl px-2.5 py-2 text-xs font-medium border min-h-[38px] whitespace-nowrap ${
                      sessionCategory === cat
                        ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                        : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                    }`}
                  >
                    {copy.vault.planner.categories[cat]}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1.5 text-xs">
              <span className="font-semibold text-[#1E1818]">{copy.vault.planner.dateTimeLabel}</span>
              <input
                type="datetime-local"
                value={sessionDatetime}
                onChange={(e) => setSessionDatetime(e.target.value)}
                className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3 py-2.5 text-xs font-mono-num text-[#1E1818] min-h-[42px]"
              />
            </label>

            <label className="block space-y-1.5 text-xs">
              <span className="font-semibold text-[#1E1818]">{copy.vault.planner.recurrenceLabel}</span>
              <select
                value={sessionRecurrence}
                onChange={(e) => setSessionRecurrence(e.target.value as SessionRecurrence)}
                className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3 py-2.5 text-xs text-[#1E1818] min-h-[42px]"
              >
                <option value="once">{copy.vault.planner.recurrences.once}</option>
                <option value="biweekly">{copy.vault.planner.recurrences.biweekly}</option>
                <option value="monthly">{copy.vault.planner.recurrences.monthly}</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-xs">
              <span className="font-semibold text-[#1E1818]">{copy.vault.planner.linkedLookLabel}</span>
              <select
                value={linkedLookId}
                onChange={(e) => setLinkedLookId(e.target.value)}
                className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3 py-2.5 text-xs text-[#1E1818] min-h-[42px]"
              >
                <option value="">{copy.vault.planner.noLinkedLook}</option>
                {lookbook.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} ({copy.vault.lookbook.occasions[l.occasion]})
                  </option>
                ))}
              </select>
            </label>

            <input
              type="text"
              value={salonName}
              onChange={(e) => setSalonName(e.target.value)}
              placeholder={copy.vault.planner.salonPlaceholder}
              className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-3.5 py-2.5 text-xs text-[#1E1818] min-h-[42px]"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#8C3B4D] py-3 text-xs font-semibold text-white hover:bg-[#752E3E] min-h-[44px]"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>{copy.vault.planner.addSessionBtn}</span>
            </button>

            {!isPro && (
              <p className="text-[11px] text-center text-[#6B5E5B]">{copy.vault.planner.freeSessionQuotaNote}</p>
            )}

            {/* Browser Push Permission Button */}
            {notifPerm !== 'unsupported' && (
              <div className="pt-3 border-t border-[#EFE8E6]">
                <button
                  type="button"
                  onClick={handleRequestNotifications}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] min-h-[40px]"
                >
                  <Bell className="w-3.5 h-3.5 text-[#8C3B4D]" />
                  <span>
                    {notifPerm === 'granted'
                      ? copy.vault.planner.testAlertBtn
                      : copy.vault.planner.enableAlertsBtn}
                  </span>
                </button>
              </div>
            )}
          </form>

          {/* Monthly Calendar + Chronological Timeline */}
          <div className="space-y-6">
            {/* Interactive Monthly Calendar */}
            <div className="rounded-3xl border border-[#E5DDDB] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl text-[#1E1818]">
                  {calendarCursor.toLocaleString(undefined, { month: 'long', year: 'numeric' })}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarCursor(new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1))
                    }
                    className="p-2 rounded-xl border border-[#E5DDDB] hover:border-[#8C3B4D]"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarCursor(new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1))
                    }
                    className="p-2 rounded-xl border border-[#E5DDDB] hover:border-[#8C3B4D]"
                    aria-label="Next month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-mono-num">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <div key={i} className="py-1 text-[#6B5E5B] font-semibold">
                    {d}
                  </div>
                ))}
                {calendarDays.map((cell, idx) =>
                  cell.day === null ? (
                    <div key={idx} className="h-10" />
                  ) : (
                    <button
                      key={cell.isoDate}
                      type="button"
                      onClick={() => {
                        if (cell.isoDate) {
                          setSessionDatetime(`${cell.isoDate}T11:00`);
                        }
                      }}
                      className={`h-10 rounded-xl flex flex-col items-center justify-center transition-colors tabular-nums ${
                        cell.sessionsCount > 0
                          ? 'bg-[#8C3B4D] text-white font-semibold'
                          : 'bg-[#FAF8F7] text-[#1E1818] hover:border hover:border-[#8C3B4D]/40'
                      }`}
                    >
                      <span>{cell.day}</span>
                      {cell.sessionsCount > 0 && (
                        <span className="text-[9px] leading-none opacity-85">×{cell.sessionsCount}</span>
                      )}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Upcoming Sessions Timeline */}
            <div className="space-y-3">
              <h3 className="font-display text-xl text-[#1E1818]">{copy.vault.planner.timelineHeading}</h3>
              {sessions.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#DFD5D2] bg-white/80 p-8 text-center text-xs text-[#5C504E]">
                  {copy.vault.planner.emptySessions}
                </div>
              ) : (
                <div className="divide-y divide-[#E5DDDB] rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden">
                  {sessions.map((item) => {
                    const isWithin24 = urgentSessions.some((u) => u.id === item.id);
                    const linkedLook = lookbook.find((l) => l.id === item.linkedLookId);
                    return (
                      <div key={item.id} className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E5B]">
                              <span className="font-semibold text-[#8C3B4D]">
                                {copy.vault.planner.categories[item.category]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-num tabular-nums">
                                {new Date(item.sessionDatetime).toLocaleString()}
                              </span>
                              {item.recurrence !== 'once' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{copy.vault.planner.recurrences[item.recurrence]}</span>
                                </>
                              )}
                              {isWithin24 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-semibold text-[#8C3B4D]">
                                    {copy.vault.planner.within24hTag}
                                  </span>
                                </>
                              )}
                            </div>
                            <h4 className="text-base font-semibold text-[#1E1818]">{item.title}</h4>
                            {(item.salonName || linkedLook) && (
                              <div className="text-xs text-[#5C504E]">
                                {item.salonName ? <span>{item.salonName}</span> : null}
                                {item.salonName && linkedLook ? <span aria-hidden="true"> · </span> : null}
                                {linkedLook ? <span>{linkedLook.title}</span> : null}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onDeleteSession(item.id)}
                            aria-label={copy.vault.lookbook.deleteLook}
                            className="p-2 rounded-lg text-[#6B5E5B] hover:text-[#8C3B4D] hover:bg-[#FAF8F7]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => downloadSessionIcs(item, linkedLook?.title)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-3 py-2 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] min-h-[36px] whitespace-nowrap"
                          >
                            <Calendar className="w-3.5 h-3.5 text-[#8C3B4D]" />
                            <span>{copy.vault.planner.downloadIcsBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyReminder(item, linkedLook)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD5D2] bg-white px-3 py-2 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] min-h-[36px] whitespace-nowrap"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-[#8C3B4D]" />
                            )}
                            <span>
                              {copiedId === item.id
                                ? copy.vault.planner.copiedMsg
                                : copy.vault.planner.copyReminderBtn}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
