import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Check,
  Copy,
  Crown,
  DollarSign,
  Globe,
  Megaphone,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  AdminOverviewResponse,
  AdminService,
  AdminUserRow,
  PublicSiteSettings,
} from '../services/adminService';
import { LanguageCode } from '../types/studio';

interface AdminDashboardModalProps {
  isOpen: boolean;
  language: LanguageCode;
  adminEmail: string;
  onClose: () => void;
  onSettingsApplied: (settings: PublicSiteSettings) => void;
}

type AdminTab = 'overview' | 'users' | 'tracking' | 'controls';

const SITE_SETTINGS_SQL = `create table if not exists public.site_settings (
  id text primary key default 'global',
  meta_pixel_id text default '',
  meta_capi_token text default '',
  ga4_id text default '',
  gtm_id text default '',
  tiktok_pixel_id text default '',
  pinterest_tag_id text default '',
  promo_banner_enabled boolean default false,
  promo_banner_text text default '',
  free_trial_limit integer default 1 check (free_trial_limit >= 0 and free_trial_limit <= 5),
  default_brand_name text default 'Ime Beauty',
  updated_at timestamptz default now()
);
alter table public.site_settings enable row level security;
revoke all on table public.site_settings from anon, authenticated;
grant all on table public.site_settings to service_role;`;

function formatMoneyMap(map: Record<string, number>, emptyLabel = '0.00'): string {
  const entries = Object.entries(map).filter(([, v]) => v > 0);
  if (entries.length === 0) return emptyLabel;
  return entries
    .map(([cur, val]) => {
      const symbol = cur === 'EUR' ? '€' : cur === 'GBP' ? '£' : cur === 'USD' ? '$' : `${cur} `;
      return `${symbol}${val.toFixed(2)}`;
    })
    .join(' · ');
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  language,
  adminEmail,
  onClose,
  onSettingsApplied,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'pro' | 'free'>('all');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  // Tracking & Site Settings Form State
  const [metaPixelId, setMetaPixelId] = useState('');
  const [metaCapiToken, setMetaCapiToken] = useState('');
  const [hasMetaCapiToken, setHasMetaCapiToken] = useState(false);
  const [metaCapiMasked, setMetaCapiMasked] = useState('');
  const [ga4Id, setGa4Id] = useState('');
  const [gtmId, setGtmId] = useState('');
  const [tiktokPixelId, setTiktokPixelId] = useState('');
  const [pinterestTagId, setPinterestTagId] = useState('');
  const [promoBannerEnabled, setPromoBannerEnabled] = useState(false);
  const [promoBannerText, setPromoBannerText] = useState('');
  const [freeTrialLimit, setFreeTrialLimit] = useState(1);
  const [defaultBrandName, setDefaultBrandName] = useState('Ime Beauty');

  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // EU Big 4 Facebook Ad URL Builder
  const [adMarket, setAdMarket] = useState<'de' | 'fr' | 'it' | 'es' | 'gb'>('de');
  const [adCampaignName, setAdCampaignName] = useState('big4_launch_nails');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, usrList] = await Promise.all([
        AdminService.fetchOverview(),
        AdminService.fetchUsers(),
      ]);
      setOverview(ov);
      setUsers(usrList);
      setMetaPixelId(ov.settings.metaPixelId || '');
      setHasMetaCapiToken(ov.settings.hasMetaCapiToken);
      setMetaCapiMasked(ov.settings.metaCapiTokenMasked || '');
      setMetaCapiToken('');
      setGa4Id(ov.settings.ga4Id || '');
      setGtmId(ov.settings.gtmId || '');
      setTiktokPixelId(ov.settings.tiktokPixelId || '');
      setPinterestTagId(ov.settings.pinterestTagId || '');
      setPromoBannerEnabled(ov.settings.promoBannerEnabled);
      setPromoBannerText(ov.settings.promoBannerText || '');
      setFreeTrialLimit(ov.settings.freeTrialLimit);
      setDefaultBrandName(
        !ov.settings.defaultBrandName ||
          ov.settings.defaultBrandName === 'NailCraft Studio' ||
          ov.settings.defaultBrandName === 'ImeBeauty'
          ? 'Ime Beauty'
          : ov.settings.defaultBrandName
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      void loadAll();
    }
  }, [isOpen, loadAll]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userFilter === 'pro' && !u.isPro) return false;
      if (userFilter === 'free' && u.isPro) return false;
      if (!q) return true;
      return u.email.toLowerCase().includes(q) || u.displayName.toLowerCase().includes(q);
    });
  }, [users, userSearch, userFilter]);

  const maxDailyCount = useMemo(() => {
    if (!overview?.dailySeries.length) return 1;
    return Math.max(1, ...overview.dailySeries.map((d) => Math.max(d.newUsers, d.paidCount)));
  }, [overview?.dailySeries]);

  const generatedAdUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-domain.com';
    const lang = adMarket === 'gb' ? 'en' : adMarket;
    const currency = adMarket === 'gb' ? 'GBP' : 'EUR';
    const camp = encodeURIComponent(adCampaignName.trim() || 'big4_launch');
    return `${origin}/?lang=${lang}&currency=${currency}&utm_source=facebook&utm_medium=paid_social&utm_campaign=${camp}`;
  }, [adMarket, adCampaignName]);

  const handleToggleUserPro = async (user: AdminUserRow) => {
    setUpdatingUserId(user.id);
    try {
      const nextPro = !user.isPro;
      await AdminService.setUserProStatus({
        userId: user.id,
        email: user.email,
        isPro: nextPro,
      });
      setUsers((prev) =>
        prev.map((row) =>
          row.id === user.id
            ? { ...row, isPro: nextPro, subscriptionStatus: nextPro ? 'active' : 'free' }
            : row
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update subscriber status');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleSaveSettings = async (clearCapi = false) => {
    setSavingSettings(true);
    setSettingsFeedback(null);
    try {
      const res = await AdminService.saveSettings({
        metaPixelId,
        ...(clearCapi
          ? { clearMetaCapiToken: true }
          : metaCapiToken.trim()
            ? { metaCapiToken: metaCapiToken.trim() }
            : {}),
        ga4Id,
        gtmId,
        tiktokPixelId,
        pinterestTagId,
        promoBannerEnabled,
        promoBannerText,
        freeTrialLimit,
        defaultBrandName,
      });
      setHasMetaCapiToken(res.settings.hasMetaCapiToken);
      setMetaCapiToken('');
      onSettingsApplied(res.settings);
      setSettingsFeedback({
        type: 'ok',
        text: isAr
          ? res.supabaseSaved
            ? 'تم حفظ الإعدادات وتفعيل أكواد التتبع فوراً في الموقع وفي Supabase.'
            : 'تم حفظ الإعدادات وتفعيلها على الخادم (أنشئ جدول site_settings في Supabase لحفظها سحابياً أيضاً).'
          : 'Settings saved and tracking pixels applied live.',
      });
      void loadAll();
    } catch (err) {
      setSettingsFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save settings',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-6xl flex flex-col sm:rounded-3xl bg-[#FAF8F7] border border-[#E8E2E0] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <header className="px-4 sm:px-6 py-4 bg-white border-b border-[#E8E2E0] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#1E1818] text-[#E3C58E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1E1818] truncate">
                {isAr ? 'لوحة تحكم الإدارة' : 'Admin Control Center'}
              </h2>
              <p className="text-xs text-[#6B5E5B] truncate">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2E0] bg-white px-3 py-2 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] disabled:opacity-50 min-h-[38px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isAr ? 'تحديث' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded-xl border border-[#E8E2E0] bg-white text-[#6B5E5B] hover:text-[#1E1818] min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav className="px-4 sm:px-6 py-2.5 bg-white/80 border-b border-[#E8E2E0] flex items-center gap-2 overflow-x-auto studio-scroll shrink-0">
          {[
            { id: 'overview' as AdminTab, icon: BarChart3, label: isAr ? 'الإحصائيات والأرباح' : 'Overview & Revenue' },
            { id: 'users' as AdminTab, icon: Users, label: isAr ? `المشتركون (${users.length})` : `Subscribers (${users.length})` },
            { id: 'tracking' as AdminTab, icon: Activity, label: isAr ? 'أكواد التتبع والإعلانات' : 'Tracking & Pixels' },
            { id: 'controls' as AdminTab, icon: Settings, label: isAr ? 'إعدادات الموقع' : 'Site Controls' },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
                  active
                    ? 'bg-[#8C3B4D] text-white'
                    : 'bg-[#FAF8F7] text-[#6B5E5B] hover:text-[#1E1818]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Body */}
        <div className="flex-1 overflow-y-auto studio-scroll p-4 sm:p-6 space-y-6">
          {error && (
            <div className="rounded-2xl border border-[#8C3B4D]/30 bg-[#8C3B4D]/10 px-4 py-3 text-xs font-medium text-[#8C3B4D]">
              {error}
            </div>
          )}

          {/* TAB 1: OVERVIEW & REVENUE */}
          {tab === 'overview' && overview && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-[#E8E2E0] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
                    <span>{isAr ? 'الدخل الشهري المتكرر (MRR)' : 'Monthly Recurring (MRR)'}</span>
                    <DollarSign className="w-4 h-4 text-[#8C3B4D]" />
                  </div>
                  <div className="font-mono-num text-xl font-bold text-[#1E1818]">
                    {formatMoneyMap(overview.stats.mrrByCurrency)}
                  </div>
                  <div className="text-[11px] text-[#6B5E5B] font-mono-num">
                    {isAr ? 'آخر 30 يوم:' : '30d:'} {formatMoneyMap(overview.stats.revenue30dByCurrency)} ·{' '}
                    {isAr ? 'الإجمالي:' : 'Total:'} {formatMoneyMap(overview.stats.totalRevenueByCurrency)}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E8E2E0] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
                    <span>{isAr ? 'المشتركون المدفوعون (Pro)' : 'Pro Subscribers'}</span>
                    <Crown className="w-4 h-4 text-[#C5A267]" />
                  </div>
                  <div className="font-mono-num text-2xl font-bold text-[#1E1818]">
                    {overview.stats.proUsers}
                  </div>
                  <div className="text-[11px] text-[#6B5E5B] font-mono-num">
                    {isAr ? 'نسبة التحويل:' : 'Conv:'} {overview.stats.conversionRate}% ·{' '}
                    {isAr ? 'اشتراكات Stripe النشطة:' : 'Active Stripe:'} {overview.stats.activeSubscriptions}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E8E2E0] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
                    <span>{isAr ? 'إجمالي المستخدمين والجدد' : 'Total & New Users'}</span>
                    <Users className="w-4 h-4 text-[#8C3B4D]" />
                  </div>
                  <div className="font-mono-num text-2xl font-bold text-[#1E1818]">
                    {overview.stats.totalUsers}
                  </div>
                  <div className="text-[11px] text-[#6B5E5B] font-mono-num">
                    {isAr ? 'اليوم:' : 'Today:'} +{overview.stats.newUsersToday} ·{' '}
                    {isAr ? '7 أيام:' : '7d:'} +{overview.stats.newUsers7d} ·{' '}
                    {isAr ? '30 يوم:' : '30d:'} +{overview.stats.newUsers30d}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E8E2E0] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
                    <span>{isAr ? 'تفاعل التصميم والصور' : 'Studio Engagement'}</span>
                    <Sparkles className="w-4 h-4 text-[#8C3B4D]" />
                  </div>
                  <div className="font-mono-num text-2xl font-bold text-[#1E1818]">
                    {overview.stats.savedDesignsCount}
                  </div>
                  <div className="text-[11px] text-[#6B5E5B] font-mono-num">
                    {isAr ? 'مناسبات:' : 'Events:'} {overview.stats.nailEventsCount} ·{' '}
                    {isAr ? 'صور يد/قدم:' : 'Photos:'} {overview.stats.customPhotosCount}
                  </div>
                </div>
              </div>

              {/* Health Status Strip */}
              <div className="rounded-2xl border border-[#E8E2E0] bg-white p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="font-semibold text-[#1E1818]">
                  {isAr ? 'حالة الربط والتتبع:' : 'Live System Status:'}
                </div>
                <div className="flex flex-wrap items-center gap-4 font-mono-num">
                  <span className={overview.health.stripeConfigured ? 'text-emerald-700' : 'text-[#8C3B4D]'}>
                    Stripe: {overview.health.stripeConfigured ? 'ON' : 'OFF'}
                  </span>
                  <span className={overview.health.supabaseAdminConfigured ? 'text-emerald-700' : 'text-amber-700'}>
                    Supabase Admin: {overview.health.supabaseAdminConfigured ? 'ON' : 'LOCAL'}
                  </span>
                  <span className={overview.health.metaPixelActive ? 'text-emerald-700' : 'text-[#6B5E5B]'}>
                    Meta Pixel: {overview.health.metaPixelActive ? 'ACTIVE' : 'NOT SET'}
                  </span>
                  <span className={overview.health.metaCapiActive ? 'text-emerald-700' : 'text-[#6B5E5B]'}>
                    Meta CAPI: {overview.health.metaCapiActive ? 'ACTIVE' : 'NOT SET'}
                  </span>
                </div>
              </div>

              {/* 14-Day Signups & Paid Chart + Campaign Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-[#E8E2E0] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#1E1818]">
                      {isAr ? 'النمو خلال آخر 14 يوماً' : 'Last 14 Days Activity'}
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] text-[#6B5E5B]">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-[#8C3B4D]" />
                        {isAr ? 'مسجلون جدد' : 'Signups'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-sm bg-[#C5A267]" />
                        {isAr ? 'عمليات دفع' : 'Paid'}
                      </span>
                    </div>
                  </div>
                  <div className="h-40 flex items-end gap-1.5 pt-4">
                    {overview.dailySeries.map((pt) => {
                      const userH = Math.max(4, Math.round((pt.newUsers / maxDailyCount) * 100));
                      const paidH = pt.paidCount > 0 ? Math.max(8, Math.round((pt.paidCount / maxDailyCount) * 100)) : 0;
                      return (
                        <div
                          key={pt.date}
                          title={`${pt.date}: ${pt.newUsers} users, ${pt.paidCount} paid`}
                          className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                        >
                          <div className="w-full flex items-end justify-center gap-0.5 h-28">
                            <div
                              className="w-1/2 rounded-t bg-[#8C3B4D]/85 transition-all"
                              style={{ height: `${userH}%` }}
                            />
                            {paidH > 0 && (
                              <div
                                className="w-1/2 rounded-t bg-[#C5A267] transition-all"
                                style={{ height: `${paidH}%` }}
                              />
                            )}
                          </div>
                          <span className="text-[9px] font-mono-num text-[#6B5E5B] -rotate-45 origin-center mt-1">
                            {pt.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Facebook / UTM Campaign Attribution */}
                <div className="rounded-2xl border border-[#E8E2E0] bg-white p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#1E1818]">
                    {isAr ? 'أداء الحملات الإعلانية (UTM / Facebook)' : 'Ad Campaign Revenue Attribution'}
                  </h3>
                  {overview.campaigns.length === 0 ? (
                    <p className="text-xs text-[#6B5E5B] py-6 text-center">
                      {isAr
                        ? 'ستظهر هنا كل حملة إعلانية حققت مبيعات فور بدء الدفع عبر Stripe.'
                        : 'Paid checkouts attributed to UTM campaigns will appear here.'}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E8E2E0]">
                      {overview.campaigns.map((c, idx) => (
                        <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                          <div className="min-w-0">
                            <div className="font-semibold text-[#1E1818] truncate">{c.campaign}</div>
                            <div className="text-[11px] text-[#6B5E5B] font-mono-num">{c.source}</div>
                          </div>
                          <div className="text-end font-mono-num shrink-0">
                            <div className="font-semibold text-[#8C3B4D]">{formatMoneyMap(c.revenueByCurrency)}</div>
                            <div className="text-[11px] text-[#6B5E5B]">
                              {c.paidCount} {isAr ? 'مبيعات' : 'sales'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Stripe Payments */}
              <div className="rounded-2xl border border-[#E8E2E0] bg-white p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#1E1818]">
                  {isAr ? 'أحدث المدفوعات الناجحة (Stripe)' : 'Recent Paid Stripe Checkouts'}
                </h3>
                {overview.recentPayments.length === 0 ? (
                  <p className="text-xs text-[#6B5E5B] py-4 text-center">
                    {isAr ? 'لا توجد مدفوعات مسجلة في Stripe بعد.' : 'No paid Stripe checkouts recorded yet.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-start">
                      <thead>
                        <tr className="border-b border-[#E8E2E0] text-[#6B5E5B]">
                          <th className="py-2 pe-3 font-medium text-start">{isAr ? 'البريد الإلكتروني' : 'Customer'}</th>
                          <th className="py-2 px-3 font-medium text-start">{isAr ? 'المبلغ' : 'Amount'}</th>
                          <th className="py-2 px-3 font-medium text-start">{isAr ? 'المصدر / الحملة' : 'Source / Campaign'}</th>
                          <th className="py-2 ps-3 font-medium text-end">{isAr ? 'التاريخ' : 'Date'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8E2E0]/70">
                        {overview.recentPayments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-2.5 pe-3 font-medium text-[#1E1818]">{p.email}</td>
                            <td className="py-2.5 px-3 font-mono-num font-semibold text-emerald-700">
                              {p.amount.toFixed(2)} {p.currency}
                            </td>
                            <td className="py-2.5 px-3 text-[#6B5E5B] font-mono-num">
                              {p.utmCampaign || p.utmSource || (p.fbclid ? 'fbclid' : 'Direct')}
                            </td>
                            <td className="py-2.5 ps-3 text-end font-mono-num text-[#6B5E5B]">
                              {new Date(p.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SUBSCRIBERS & USER MANAGEMENT */}
          {tab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-[#6B5E5B] absolute top-1/2 -translate-y-1/2 start-3" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={isAr ? 'ابحث بالبريد الإلكتروني أو الاسم...' : 'Search by email or name...'}
                    className="w-full rounded-xl border border-[#E8E2E0] bg-white ps-9 pe-3 py-2.5 text-xs text-[#1E1818] min-h-[40px]"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  {(['all', 'pro', 'free'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setUserFilter(f)}
                      className={`rounded-xl px-3 py-2 text-xs font-medium min-h-[38px] ${
                        userFilter === f
                          ? 'bg-[#1E1818] text-white'
                          : 'bg-white border border-[#E8E2E0] text-[#6B5E5B]'
                      }`}
                    >
                      {f === 'all' ? (isAr ? 'الكل' : 'All') : f === 'pro' ? 'Pro' : isAr ? 'مجاني' : 'Free'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E8E2E0] bg-white overflow-hidden">
                {filteredUsers.length === 0 ? (
                  <p className="p-6 text-center text-xs text-[#6B5E5B]">
                    {isAr ? 'لا يوجد مستخدمون مطابقون للبحث.' : 'No matching users found.'}
                  </p>
                ) : (
                  <div className="divide-y divide-[#E8E2E0]">
                    {filteredUsers.map((u) => (
                      <div
                        key={`${u.source}-${u.id}`}
                        className="p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#1E1818] truncate">{u.displayName}</span>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                                u.isPro
                                  ? 'bg-[#C5A267]/20 text-[#7A5922]'
                                  : 'bg-[#FAF8F7] text-[#6B5E5B] border border-[#E8E2E0]'
                              }`}
                            >
                              {u.isPro ? 'PRO' : 'FREE'}
                            </span>
                          </div>
                          <div className="text-xs text-[#6B5E5B] truncate">{u.email}</div>
                          <div className="text-[11px] font-mono-num text-[#6B5E5B]">
                            {new Date(u.createdAt).toLocaleDateString()} · {u.source}
                            {u.stripeCustomerId ? ` · ${u.stripeCustomerId}` : ''}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={updatingUserId === u.id}
                          onClick={() => void handleToggleUserPro(u)}
                          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors min-h-[38px] disabled:opacity-50 ${
                            u.isPro
                              ? 'border border-[#E8E2E0] bg-[#FAF8F7] text-[#1E1818] hover:border-[#8C3B4D]'
                              : 'bg-[#8C3B4D] text-white hover:bg-[#732F3E]'
                          }`}
                        >
                          {u.isPro
                            ? isAr
                              ? 'إرجاع للمجاني'
                              : 'Revoke Pro'
                            : isAr
                              ? 'تفعيل Pro يدوياً'
                              : 'Grant Pro'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: TRACKING PIXELS & EU BIG 4 AD URL BUILDER */}
          {tab === 'tracking' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#E8E2E0] bg-white p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#1E1818]">
                    {isAr ? 'أكواد التتبع والتحويلات' : 'Ad & Analytics Tracking IDs'}
                  </h3>
                  <p className="text-xs text-[#6B5E5B] mt-1">
                    {isAr
                      ? 'أضف معرفات البيكسل وسيتم تفعيلها فوراً لجميع الزوار وتتبع أحداث التسجيل والدفع.'
                      : 'Enter pixel IDs below to activate live tracking across the studio immediately.'}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                      Meta (Facebook / Instagram) Pixel ID
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={metaPixelId}
                      onChange={(e) => setMetaPixelId(e.target.value)}
                      placeholder="123456789012345"
                      className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-[#1E1818]">
                        Meta Conversions API (CAPI) Token
                      </label>
                      {hasMetaCapiToken && (
                        <span className="text-[11px] font-mono-num text-emerald-700">
                          {isAr ? 'مفعل:' : 'Saved:'} {metaCapiMasked}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        dir="ltr"
                        value={metaCapiToken}
                        onChange={(e) => setMetaCapiToken(e.target.value)}
                        placeholder={
                          hasMetaCapiToken
                            ? isAr
                              ? 'أدخل توكن جديد لتحديثه...'
                              : 'Enter new token to replace...'
                            : 'EAA...'
                        }
                        className="flex-1 rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
                      />
                      {hasMetaCapiToken && (
                        <button
                          type="button"
                          onClick={() => void handleSaveSettings(true)}
                          className="rounded-xl border border-[#E8E2E0] px-3 text-xs text-[#8C3B4D] hover:bg-[#FAF8F7]"
                        >
                          {isAr ? 'مسح' : 'Clear'}
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#6B5E5B] mt-1">
                      {isAr
                        ? 'يرسل أحداث Purchase من الخادم مباشرة لفيسبوك لتفادي حظر الإعلانات في أوروبا iOS.'
                        : 'Fires server-side Purchase events directly from Stripe to Meta.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                        Google Analytics 4 (GA4)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={ga4Id}
                        onChange={(e) => setGa4Id(e.target.value)}
                        placeholder="G-XXXXXXXXXX"
                        className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                        Google Tag Manager (GTM)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={gtmId}
                        onChange={(e) => setGtmId(e.target.value)}
                        placeholder="GTM-XXXXXXX"
                        className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                        TikTok Pixel ID
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={tiktokPixelId}
                        onChange={(e) => setTiktokPixelId(e.target.value)}
                        placeholder="CXXXXXXXXXXXXXXX"
                        className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                        Pinterest Tag ID
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={pinterestTagId}
                        onChange={(e) => setPinterestTagId(e.target.value)}
                        placeholder="2612345678901"
                        className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
                      />
                    </div>
                  </div>
                </div>

                {settingsFeedback && (
                  <p
                    className={`text-xs font-medium ${
                      settingsFeedback.type === 'ok' ? 'text-emerald-700' : 'text-[#8C3B4D]'
                    }`}
                  >
                    {settingsFeedback.text}
                  </p>
                )}

                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => void handleSaveSettings(false)}
                  className="w-full rounded-xl bg-[#8C3B4D] py-2.5 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors disabled:opacity-50 min-h-[42px]"
                >
                  {savingSettings
                    ? isAr
                      ? 'جاري الحفظ...'
                      : 'Saving...'
                    : isAr
                      ? 'حفظ وتفعيل أكواد التتبع'
                      : 'Save & Activate Tracking'}
                </button>
              </div>

              {/* EU Big 4 Facebook Ad Campaign URL Builder */}
              <div className="rounded-2xl border border-[#E8E2E0] bg-white p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#8C3B4D]" />
                  <h3 className="text-sm font-semibold text-[#1E1818]">
                    {isAr ? 'منشئ روابط إعلانات فيسبوك — أوروبا Big 4' : 'Europe Big 4 Facebook Ad URL Builder'}
                  </h3>
                </div>
                <p className="text-xs text-[#6B5E5B]">
                  {isAr
                    ? 'اختر الدولة المستهدفة واسم الحملة لنسخ رابط الإعلان جاهزاً لمدير إعلانات فيسبوك.'
                    : 'Generate localized landing URLs with UTM attribution for Meta Ads Manager.'}
                </p>

                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { code: 'de' as const, label: 'DE 🇩🇪' },
                    { code: 'fr' as const, label: 'FR 🇫🇷' },
                    { code: 'it' as const, label: 'IT 🇮🇹' },
                    { code: 'es' as const, label: 'ES 🇪🇸' },
                    { code: 'gb' as const, label: 'UK 🇬🇧' },
                  ].map((m) => (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => setAdMarket(m.code)}
                      className={`rounded-xl py-2 text-xs font-semibold transition-colors min-h-[38px] ${
                        adMarket === m.code
                          ? 'bg-[#1E1818] text-white'
                          : 'bg-[#FAF8F7] border border-[#E8E2E0] text-[#1E1818]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                    {isAr ? 'اسم الحملة (utm_campaign)' : 'Campaign Name (utm_campaign)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={adCampaignName}
                    onChange={(e) => setAdCampaignName(e.target.value)}
                    placeholder="de_nail_studio_v1"
                    className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
                  />
                </div>

                <div className="rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] p-3 space-y-2">
                  <div className="text-[11px] font-mono-num text-[#1E1818] break-all" dir="ltr">
                    {generatedAdUrl}
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyText('ad_url', generatedAdUrl)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#E8E2E0] px-3 py-1.5 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D]"
                  >
                    {copiedKey === 'ad_url' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'ad_url' ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ رابط الإعلان' : 'Copy Ad URL'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SITE CONTROLS */}
          {tab === 'controls' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#E8E2E0] bg-white p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#8C3B4D]" />
                  <h3 className="text-sm font-semibold text-[#1E1818]">
                    {isAr ? 'إعدادات الموقع والتحويل' : 'Site & Conversion Controls'}
                  </h3>
                </div>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] p-3 cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-[#1E1818]">
                      {isAr ? 'تفعيل الشريط الترويجي أعلى الموقع' : 'Enable Top Promo Banner'}
                    </div>
                    <div className="text-[11px] text-[#6B5E5B]">
                      {isAr ? 'يظهر لكل الزوار لتسريع الاشتراك المدفوع' : 'Shown to all visitors above the studio'}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={promoBannerEnabled}
                    onChange={(e) => setPromoBannerEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#8C3B4D]"
                  />
                </label>

                <div>
                  <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                    {isAr ? 'نص الشريط الترويجي' : 'Promo Banner Message'}
                  </label>
                  <input
                    type="text"
                    value={promoBannerText}
                    onChange={(e) => setPromoBannerText(e.target.value)}
                    maxLength={140}
                    placeholder={isAr ? 'مثال: ✨ عرض خاص: افتحي كل الأدوات وبطاقة الصالون اليوم' : 'Launch offer: Unlock Salon Tech Cards & Pro Tools'}
                    className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs text-[#1E1818] min-h-[40px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                      {isAr ? 'عدد التجارب المجانية لكل أداة' : 'Free Trials Per Tool'}
                    </label>
                    <select
                      value={freeTrialLimit}
                      onChange={(e) => setFreeTrialLimit(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
                    >
                      <option value={0}>0 ({isAr ? 'قفل فوري / Pro فقط' : 'Strict Pro Only'})</option>
                      <option value={1}>1 ({isAr ? 'موصى به للتحويل' : '1 Preview - Recommended'})</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1E1818] mb-1">
                      {isAr ? 'الاسم الافتراضي للعلامة' : 'Default Studio Brand'}
                    </label>
                    <input
                      type="text"
                      value={defaultBrandName}
                      onChange={(e) => setDefaultBrandName(e.target.value)}
                      maxLength={36}
                      className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs text-[#1E1818] min-h-[40px]"
                    />
                  </div>
                </div>

                {settingsFeedback && (
                  <p
                    className={`text-xs font-medium ${
                      settingsFeedback.type === 'ok' ? 'text-emerald-700' : 'text-[#8C3B4D]'
                    }`}
                  >
                    {settingsFeedback.text}
                  </p>
                )}

                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => void handleSaveSettings(false)}
                  className="w-full rounded-xl bg-[#1E1818] py-2.5 text-xs font-semibold text-white hover:bg-[#332A2A] transition-colors disabled:opacity-50 min-h-[42px]"
                >
                  {savingSettings
                    ? isAr
                      ? 'جاري الحفظ...'
                      : 'Saving...'
                    : isAr
                      ? 'حفظ إعدادات الموقع'
                      : 'Save Site Controls'}
                </button>
              </div>

              {/* Supabase Table Setup Helper */}
              <div className="rounded-2xl border border-[#E8E2E0] bg-white p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#1E1818]">
                    {isAr ? 'جدول الإعدادات السحابية (Supabase)' : 'Supabase Cloud Settings Table'}
                  </h3>
                  <span
                    className={`text-[11px] font-mono-num px-2 py-0.5 rounded-md ${
                      overview?.health.supabaseSettingsTableReady
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {overview?.health.supabaseSettingsTableReady
                      ? isAr
                        ? 'متصل'
                        : 'Ready'
                      : isAr
                        ? 'بحاجة لتشغيل SQL'
                        : 'Run SQL'}
                  </span>
                </div>
                <p className="text-xs text-[#6B5E5B]">
                  {isAr
                    ? 'لتخزين أكواد التتبع وإعدادات الموقع بشكل دائم في قاعدة بيانات Supabase، شغّل هذا الكود مرة واحدة في Supabase SQL Editor:'
                    : 'Run this once in Supabase SQL Editor to persist tracking codes and site settings in PostgreSQL:'}
                </p>
                <pre
                  dir="ltr"
                  className="rounded-xl bg-[#1E1818] text-[#FAF8F7] p-3 text-[10px] font-mono-num overflow-x-auto max-h-48"
                >
                  {SITE_SETTINGS_SQL}
                </pre>
                <button
                  type="button"
                  onClick={() => void copyText('sql', SITE_SETTINGS_SQL)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-1.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D]"
                >
                  {copiedKey === 'sql' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'sql' ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ كود SQL' : 'Copy SQL'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
