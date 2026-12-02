import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  CalendarClock,
  Camera,
  Check,
  Crown,
  Droplets,
  Eye,
  Gem,
  Mail,
  Palette,
  Ruler,
  Scissors,
  ShieldCheck,
  Smile,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import heroNailAvif800 from '../assets/images/hero_nail_atelier_1795979283132-800.avif';
import heroNailAvif1600 from '../assets/images/hero_nail_atelier_1795979283132-1600.avif';
import heroNailWebp800 from '../assets/images/hero_nail_atelier_1795979283132-800.webp';
import heroNailWebp1600 from '../assets/images/hero_nail_atelier_1795979283132-1600.webp';

import jewelryAvif800 from '../assets/images/studio_jewelry_tryon_1796069539688-800.avif';
import jewelryAvif1600 from '../assets/images/studio_jewelry_tryon_1796069539688-1600.avif';
import jewelryWebp800 from '../assets/images/studio_jewelry_tryon_1796069539688-800.webp';
import jewelryWebp1600 from '../assets/images/studio_jewelry_tryon_1796069539688-1600.webp';

import hairAvif800 from '../assets/images/studio_hair_balayage_1796069538898-800.avif';
import hairAvif1600 from '../assets/images/studio_hair_balayage_1796069538898-1600.avif';
import hairWebp800 from '../assets/images/studio_hair_balayage_1796069538898-800.webp';
import hairWebp1600 from '../assets/images/studio_hair_balayage_1796069538898-1600.webp';

import lipsEyesAvif800 from '../assets/images/studio_lips_eyes_1796069540035-800.avif';
import lipsEyesAvif1600 from '../assets/images/studio_lips_eyes_1796069540035-1600.avif';
import lipsEyesWebp800 from '../assets/images/studio_lips_eyes_1796069540035-800.webp';
import lipsEyesWebp1600 from '../assets/images/studio_lips_eyes_1796069540035-1600.webp';

import photoCaptureAvif800 from '../assets/images/bento_photo_capture_1795979917070-800.avif';
import photoCaptureAvif1600 from '../assets/images/bento_photo_capture_1795979917070-1600.avif';
import photoCaptureWebp800 from '../assets/images/bento_photo_capture_1795979917070-800.webp';
import photoCaptureWebp1600 from '../assets/images/bento_photo_capture_1795979917070-1600.webp';

import { BeautyCopy } from '../i18n/beautyTranslations';
import { LandingCopy } from '../i18n/landingTranslations';
import { TranslationDict } from '../i18n/translations';
import { ConsentService, isUsVisitor } from '../services/consentService';
import { SupabaseService, VerifiedTestimonial } from '../services/supabaseService';
import { track } from '../services/track';
import {
  BeautyTryOnDomainId,
  CurrencyCode,
  LanguageCode,
  StudioDomainId,
  StudioToolId,
} from '../types/studio';
import { CURRENCIES } from '../utils/currency';
import { LegalSlug } from './LegalPage';
import { ResponsiveImageAsset, ResponsivePicture } from './ResponsivePicture';

interface LandingPageProps {
  brandName: string;
  language: LanguageCode;
  currency: CurrencyCode;
  trialDays: number;
  trialEligible?: boolean;
  isPro: boolean;
  dir: 'ltr' | 'rtl';
  t: TranslationDict;
  landingCopy: LandingCopy;
  beautyCopy: BeautyCopy;
  onEnterStudio: (tool?: StudioToolId, presetColor?: { color: string; label: string }) => void;
  onSelectDomain: (domain: StudioDomainId) => void;
  onOpenVault: (tab?: 'lookbook' | 'beautyId' | 'planner') => void;
  onOpenCustomPhoto: () => void;
  onOpenPricing: () => void;
  onOpenAccount: () => void;
  onOpenLegal: (slug: LegalSlug) => void;
  onOpenCookieSettings: () => void;
  onDoNotSell: () => void;
  verifiedTestimonials: VerifiedTestimonial[];
}

const HERO_BEAUTY_ASSET: ResponsiveImageAsset = {
  avif800: '/images/hero-beauty-800.avif',
  avif1600: '/images/hero-beauty-1600.avif',
  webp800: '/images/hero-beauty-800.webp',
  webp1600: '/images/hero-beauty-1600.webp',
  width: 1200,
  height: 896,
};

const HERO_NAIL_ASSET: ResponsiveImageAsset = {
  avif800: heroNailAvif800,
  avif1600: heroNailAvif1600,
  webp800: heroNailWebp800,
  webp1600: heroNailWebp1600,
  width: 1200,
  height: 896,
};

const JEWELRY_ASSET: ResponsiveImageAsset = {
  avif800: jewelryAvif800,
  avif1600: jewelryAvif1600,
  webp800: jewelryWebp800,
  webp1600: jewelryWebp1600,
  width: 1200,
  height: 896,
};

const HAIR_ASSET: ResponsiveImageAsset = {
  avif800: hairAvif800,
  avif1600: hairAvif1600,
  webp800: hairWebp800,
  webp1600: hairWebp1600,
  width: 1200,
  height: 896,
};

const LIPS_EYES_ASSET: ResponsiveImageAsset = {
  avif800: lipsEyesAvif800,
  avif1600: lipsEyesAvif1600,
  webp800: lipsEyesWebp800,
  webp1600: lipsEyesWebp1600,
  width: 1200,
  height: 896,
};

const PHOTO_CAPTURE_ASSET: ResponsiveImageAsset = {
  avif800: photoCaptureAvif800,
  avif1600: photoCaptureAvif1600,
  webp800: photoCaptureWebp800,
  webp1600: photoCaptureWebp1600,
  width: 1200,
  height: 896,
};

const HERO_SWATCHES = [
  { hex: '#7A1E32', label: 'OPI · Malaga Wine' },
  { hex: '#EDE6E3', label: 'CND · Negligee Pearl' },
  { hex: '#A86470', label: 'DND · Rosewood Mauve' },
  { hex: '#3B2823', label: 'Gelish · Espresso' },
];

const SPOTLIGHT_MEDIA: Record<BeautyTryOnDomainId, ResponsiveImageAsset> = {
  nails: HERO_NAIL_ASSET,
  jewelry: JEWELRY_ASSET,
  hair: HAIR_ASSET,
  lips: LIPS_EYES_ASSET,
  eyes: LIPS_EYES_ASSET,
};

const DOMAIN_ICONS: Record<BeautyTryOnDomainId, React.ComponentType<{ className?: string }>> = {
  nails: Palette,
  jewelry: Gem,
  hair: Scissors,
  lips: Smile,
  eyes: Eye,
};

const VAULT_ICONS: Record<'lookbook' | 'beautyId' | 'planner', React.ComponentType<{ className?: string }>> = {
  lookbook: BookmarkCheck,
  beautyId: UserCheck,
  planner: CalendarClock,
};

export const LandingPage: React.FC<LandingPageProps> = ({
  brandName,
  currency,
  trialDays,
  trialEligible = true,
  isPro,
  dir,
  t,
  landingCopy: copy,
  beautyCopy,
  onEnterStudio,
  onSelectDomain,
  onOpenVault,
  onOpenCustomPhoto,
  onOpenPricing,
  onOpenAccount,
  onOpenLegal,
  onOpenCookieSettings,
  onDoNotSell,
  verifiedTestimonials,
}) => {
  const [activeSpotlight, setActiveSpotlight] = useState<BeautyTryOnDomainId>('nails');
  const [usOptOutSaved, setUsOptOutSaved] = useState(false);
  const [leadEmail, setLeadEmail] = useState('');
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadBusy, setLeadBusy] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  const showUsPrivacyLink = isUsVisitor();
  const optedOutActive = usOptOutSaved || Boolean(ConsentService.read()?.doNotSell);

  const currCfg = CURRENCIES[currency];
  const priceDisplay = currCfg.proPriceFormatted;
  const priceSuffix = '/month';
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const domainOrder: BeautyTryOnDomainId[] = ['nails', 'jewelry', 'hair', 'lips', 'eyes'];
  const currentSpotlight = copy.studioSpotlights[activeSpotlight];
  const CurrentDomainIcon = DOMAIN_ICONS[activeSpotlight];

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError(null);
    setLeadBusy(true);
    const res = await SupabaseService.submitLead(leadEmail, 'press_on_guide', leadConsent);
    setLeadBusy(false);
    if (!res.ok) {
      setLeadError(res.error || 'Please check your email address.');
      return;
    }
    if (leadConsent) {
      track('Lead', { source: 'press_on_guide' });
    }
    setLeadSubmitted(true);
  };

  return (
    <div className="w-full max-w-full overflow-x-clip">
      {/* 1. Editorial Split Hero & KPI Strip */}
      <section className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-10 pt-3 sm:pt-10 lg:pt-14 pb-8 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-stretch">
          {/* Left Copy & Action Column */}
          <div className="lg:col-span-6 min-w-0 flex flex-col justify-between gap-5 sm:gap-7 py-1">
            <div className="space-y-3.5 sm:space-y-5 min-w-0">
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-y-1 sm:gap-x-3 text-[11px] sm:text-xs font-medium tracking-[0.04em] text-[#6B5E5B]">
                <span className="break-words">{copy.heroKicker}</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#8C3B4D] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{beautyCopy.privacyBadge}</span>
                </span>
              </div>

              <h1 className="font-display text-[clamp(1.65rem,6.4vw,3.55rem)] leading-[1.14] tracking-[-0.015em] text-[#1E1818] [text-wrap:balance] break-words">
                {copy.heroTitle}
              </h1>

              <p className="font-editorial text-[16.5px] sm:text-[20px] leading-[1.58] text-[#4E4341] max-w-xl break-words">
                {copy.heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onEnterStudio('basic_studio')}
                  className="inline-flex w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full bg-[#8C3B4D] px-5 sm:px-6 py-3 sm:py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(140,59,77,0.22)] hover:bg-[#762E3E] transition-all duration-200 active:scale-[0.98] whitespace-normal sm:whitespace-nowrap text-center min-h-[46px] sm:min-h-[48px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B4D]/40"
                >
                  <span>{copy.heroPrimaryCta}</span>
                  <ArrowIcon className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('studio-spotlights');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                      onOpenVault('lookbook');
                    }
                  }}
                  className="inline-flex w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full border border-[#DFD5D2] bg-white px-5 py-3 sm:py-3.5 text-sm font-medium text-[#1E1818] hover:border-[#8C3B4D] transition-colors whitespace-normal sm:whitespace-nowrap text-center min-h-[46px] sm:min-h-[48px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B4D]/30"
                >
                  <Sparkles className="w-4 h-4 text-[#8C3B4D] shrink-0" />
                  <span>{copy.heroSecondaryCta}</span>
                </button>
              </div>
            </div>

            {/* Interactive Quick-Try Signature Shades */}
            <div className="pt-4 sm:pt-5 border-t border-[#E5DDDB] space-y-2.5 sm:space-y-3">
              <p className="text-xs font-medium text-[#6B5E5B]">{copy.heroQuickTryLabel}</p>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
                {HERO_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => onEnterStudio('basic_studio', { color: swatch.hex, label: swatch.label })}
                    className="group inline-flex items-center gap-2 sm:gap-2.5 rounded-xl border border-[#E5DDDB] bg-white px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] transition-colors min-h-[40px] sm:min-h-[42px] min-w-0"
                  >
                    <span
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border border-black/15 shrink-0 transition-transform duration-150 group-hover:scale-110"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="truncate">{swatch.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Editorial Still-Life Visual Frame + 6s Looping Studio Motion Preview */}
          <div className="lg:col-span-6 min-w-0 w-full aspect-[4/3] sm:aspect-auto sm:min-h-[440px]">
            <div className="relative w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E5DDDB] bg-gradient-to-br from-[#F1EBEA] to-[#E4D9D5]">
              <ResponsivePicture
                asset={HERO_BEAUTY_ASSET}
                alt={copy.heroCardCaption}
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1818]/80 via-[#1E1818]/10 to-transparent pointer-events-none" />

              {/* 6-Second Muted Looping Studio Demo Video */}
              <div className="absolute top-3 end-3 sm:top-4 sm:end-4 w-24 sm:w-44 aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden border border-white/45 bg-[#1E1818] shadow-[0_12px_28px_rgba(30,24,24,0.35)]">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  width={640}
                  height={480}
                  poster="/images/hero-beauty-800.webp"
                  aria-label="Ime Beauty live hand color preview"
                  className="w-full h-full object-cover"
                >
                  <source src="/hero-demo.mp4" type="video/mp4" />
                </video>
                <span className="hidden sm:inline-block absolute bottom-1.5 start-2 rounded bg-[#1E1818]/75 px-1.5 py-0.5 text-[10px] font-medium text-[#FAF8F7]">
                  Live Studio Demo
                </span>
              </div>

              <div className="absolute bottom-3.5 inset-x-3.5 sm:bottom-5 sm:inset-x-6 flex flex-wrap items-end justify-between gap-3 sm:gap-4 text-[#FAF8F7]">
                <div className="space-y-0.5 sm:space-y-1 min-w-0">
                  <div className="text-[10px] sm:text-[11px] font-medium tracking-[0.04em] text-[#E3C58E]">
                    {copy.heroHarmonyTag}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] sm:text-xs font-medium text-white/95">
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#7A1E32] border border-white/50 shrink-0" />
                    <span className="truncate sm:whitespace-normal">{copy.heroCardCaption}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterStudio('basic_studio')}
                  className="hidden sm:inline-block text-xs font-semibold text-[#E3C58E] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  {copy.heroPrimaryCta}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Atelier Showcase Strip */}
        <div className="relative mt-7 sm:mt-10 lg:mt-14 rounded-2xl sm:rounded-[28px] border border-[#E4D3CE] bg-gradient-to-br from-[#FFFDFB] via-[#FCF4F2] to-[#F5E7E3] shadow-[0_22px_52px_-26px_rgba(140,59,77,0.24)] overflow-hidden">
          {/* Ambient Luxury Blush & Champagne Glow Orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -start-16 w-64 h-64 rounded-full bg-[radial-gradient(circle,rgba(227,197,142,0.26)_0%,transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -end-12 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(140,59,77,0.14)_0%,transparent_70%)]"
          />

          {/* Top Silk Gradient Accent Line with Subtle Sheen */}
          <div aria-hidden="true" className="relative h-[2.5px] w-full overflow-hidden bg-gradient-to-r from-[#E3C58E] via-[#8C3B4D] to-[#C88D7C]">
            <div className="atelier-silk-sheen absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/75 to-transparent" />
          </div>

          {/* Quiet Editorial Atelier Header Ribbon */}
          <div className="relative flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 border-b border-[#EADCD8]/90 bg-white/60 backdrop-blur-[2px]">
            <div className="flex items-center gap-2 min-w-0 text-[11px] sm:text-xs">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0"
                fill="none"
              >
                <path
                  d="M10 1.5L12.3 7.7L18.5 10L12.3 12.3L10 18.5L7.7 12.3L1.5 10L7.7 7.7L10 1.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="rgba(227,197,142,0.32)"
                />
              </svg>
              <span className="font-editorial italic font-semibold text-[#8C3B4D] whitespace-nowrap">
                {brandName}
              </span>
              <span aria-hidden="true" className="text-[#CBBBB7]">·</span>
              <span className="text-[#5B4D4A] font-medium truncate">{copy.heroHarmonyTag}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('studio-spotlights');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  onEnterStudio('basic_studio');
                }
              }}
              className="group inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#8C3B4D] hover:text-[#5E1D2D] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:underline"
            >
              <span>{copy.heroSecondaryCta}</span>
              <ArrowIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </button>
          </div>

          {/* 4-Column Jewel-Toned Interactive Pillars */}
          <div className="relative grid grid-cols-2 lg:grid-cols-4 [&>*:nth-child(even)]:border-s [&>*:nth-child(even)]:border-[#EADCD8] [&>*:nth-child(n+3)]:border-t [&>*:nth-child(n+3)]:border-[#EADCD8] lg:[&>*]:border-t-0 lg:[&>*:not(:first-child)]:border-s lg:[&>*:not(:first-child)]:border-[#EADCD8]">
            {copy.kpis.map((item, idx) => {
              const pillarThemes = [
                {
                  num: '01',
                  valueGradient: 'from-[#4F1725] via-[#8C3B4D] to-[#A74B5E]',
                  labelColor: 'text-[#2B151A]',
                  accentColor: 'text-[#8C3B4D]',
                  hoverBg: 'from-[#8C3B4D]/[0.07] via-[#F7E8EC]/60 to-transparent',
                  underline: 'from-[#8C3B4D] to-[#D4A373]',
                  onClick: () => {
                    const el = document.getElementById('studio-spotlights');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    else onEnterStudio('basic_studio');
                  },
                },
                {
                  num: '02',
                  valueGradient: 'from-[#5B3E13] via-[#9B7132] to-[#B68B46]',
                  labelColor: 'text-[#281E12]',
                  accentColor: 'text-[#9B7132]',
                  hoverBg: 'from-[#E3C58E]/[0.16] via-[#FBF5E8]/70 to-transparent',
                  underline: 'from-[#C59B4E] to-[#8C3B4D]',
                  onClick: () => onOpenCustomPhoto(),
                },
                {
                  num: '03',
                  valueGradient: 'from-[#421731] via-[#6E2D4C] to-[#94486D]',
                  labelColor: 'text-[#251320]',
                  accentColor: 'text-[#6E2D4C]',
                  hoverBg: 'from-[#6E2D4C]/[0.07] via-[#F5E9F0]/65 to-transparent',
                  underline: 'from-[#6E2D4C] to-[#B87D98]',
                  onClick: () => onEnterStudio('basic_studio'),
                },
                {
                  num: '04',
                  valueGradient: 'from-[#5C222A] via-[#A04A55] to-[#C26D67]',
                  labelColor: 'text-[#2B1719]',
                  accentColor: 'text-[#A04A55]',
                  hoverBg: 'from-[#A04A55]/[0.08] via-[#FAECEA]/65 to-transparent',
                  underline: 'from-[#A04A55] to-[#E3C58E]',
                  onClick: () =>
                    item.value.includes('24') ? onOpenVault('planner') : onEnterStudio('basic_studio'),
                },
              ];

              const theme = pillarThemes[idx] || pillarThemes[0];
              const isCompactValue = item.value.length <= 8;

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={theme.onClick}
                  className="group relative flex flex-col justify-between text-start px-3.5 sm:px-6 lg:px-7 py-4 sm:py-6 min-w-0 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C3B4D]/45"
                >
                  {/* Hover Radial Wash */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.hoverBg} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                  />

                  <div className="relative space-y-2.5 sm:space-y-3 w-full min-w-0">
                    {/* Top Row: Editorial Index + Handcrafted Domain Motif */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-editorial italic text-[13px] sm:text-sm font-semibold tracking-[0.06em] ${theme.accentColor}`}
                      >
                        {theme.num}
                      </span>

                      {idx === 0 && (
                        <div
                          aria-hidden="true"
                          className="flex items-center gap-0.5 sm:gap-1 transition-transform duration-200 group-hover:scale-105 shrink-0"
                        >
                          {[
                            '#7A1E32',
                            '#E3C58E',
                            '#5E382A',
                            '#A84B5B',
                            '#4A6B62',
                            '#C89D66',
                            '#3B2823',
                          ].map((hex) => (
                            <span
                              key={hex}
                              className="w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full border border-black/10 shadow-[0_1px_2px_rgba(30,24,24,0.12)]"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      )}

                      {idx === 1 && (
                        <div
                          aria-hidden="true"
                          className="relative w-6 h-6 flex items-center justify-center text-[#9B7132] transition-transform duration-200 group-hover:-translate-y-0.5"
                        >
                          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
                            <path
                              d="M3 8V4.5C3 3.67 3.67 3 4.5 3H8M16 3H19.5C20.33 3 21 3.67 21 4.5V8M21 16V19.5C21 20.33 20.33 21 19.5 21H16M8 21H4.5C3.67 21 3 20.33 3 19.5V16"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          </svg>
                          <ShieldCheck className="w-3.5 h-3.5 absolute" />
                        </div>
                      )}

                      {idx === 2 && (
                        <div
                          aria-hidden="true"
                          className="flex items-center text-[#6E2D4C] transition-transform duration-200 group-hover:-translate-y-0.5"
                        >
                          <svg viewBox="0 0 46 14" className="w-10 sm:w-11 h-3.5" fill="none">
                            <path d="M1 12H45" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
                            <path
                              d="M3 12V4M9 12V8M15 12V5M21 12V8M27 12V3M33 12V8M39 12V5M44 12V7"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      )}

                      {idx === 3 && (
                        <div
                          aria-hidden="true"
                          className="w-6 h-6 rounded-full bg-[#A04A55]/10 flex items-center justify-center text-[#A04A55] transition-transform duration-200 group-hover:-translate-y-0.5"
                        >
                          <CalendarClock className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    {/* Display Value with Jewel Gradient & Tabular Figures */}
                    <div
                      className={`font-display bg-gradient-to-r ${theme.valueGradient} bg-clip-text text-transparent tabular-nums break-words ${
                        isCompactValue
                          ? 'text-[1.75rem] sm:text-[2.35rem] leading-[1.08]'
                          : 'text-[1.15rem] sm:text-[1.45rem] leading-[1.2]'
                      }`}
                    >
                      {item.value}
                    </div>

                    {/* Title & Refined Editorial Subtitle */}
                    <div className="space-y-1 min-w-0">
                      <div className={`flex items-center justify-between gap-2 text-xs sm:text-[13.5px] font-semibold tracking-[-0.005em] ${theme.labelColor}`}>
                        <span className="break-words">{item.label}</span>
                        <ArrowIcon
                          className={`w-3.5 h-3.5 shrink-0 opacity-45 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 ${theme.accentColor}`}
                        />
                      </div>
                      <p className="font-editorial text-[13.5px] sm:text-[15.5px] leading-[1.45] text-[#5B4C49] break-words">
                        {item.detail}
                      </p>
                    </div>
                  </div>

                  {/* Animated Bottom Glide Accent Line */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 inset-x-0 h-[2.5px] bg-gradient-to-r ${theme.underline} scale-x-0 group-hover:scale-x-100 ltr:origin-left rtl:origin-right transition-transform duration-300`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Interactive 5-Studio Spotlight & Sensory Rituals */}
      <section
        id="studio-spotlights"
        className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-10 py-8 sm:py-10 lg:py-14 space-y-8 sm:space-y-10 scroll-mt-20"
      >
        {/* Section Heading + Privacy Subnote */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5 min-w-0">
            <h2 className="font-display text-[clamp(1.55rem,5vw,2.55rem)] leading-[1.16] text-[#1E1818] [text-wrap:balance]">
              {copy.studiosHeading}
            </h2>
            <p className="font-editorial text-[16.5px] sm:text-[18.5px] leading-[1.6] text-[#4E4341]">{copy.studiosLead}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#6B5E5B] max-w-md">
            <ShieldCheck className="w-4 h-4 text-[#8C3B4D] shrink-0" />
            <span>{beautyCopy.privacySubnote}</span>
          </div>
        </div>

        {/* Interactive Studio Segmented Switcher & Spotlight Stage */}
        <div className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden">
          {/* Segmented Tab Row (Swipeable on phones, grid on sm+) */}
          <div
            role="tablist"
            aria-label={copy.studiosHeading}
            className="flex overflow-x-auto studio-scroll sm:grid sm:grid-cols-3 lg:grid-cols-5 border-b border-[#E5DDDB] divide-x divide-[#E5DDDB] rtl:divide-x-reverse bg-[#FAF8F7]"
          >
            {domainOrder.map((domainId) => {
              const item = copy.studioSpotlights[domainId];
              const Icon = DOMAIN_ICONS[domainId];
              const isSelected = activeSpotlight === domainId;
              return (
                <button
                  key={domainId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSpotlight(domainId)}
                  className={`px-3.5 sm:px-5 py-3.5 sm:py-4 text-start transition-colors flex items-center justify-between gap-2 min-h-[50px] sm:min-h-[58px] shrink-0 sm:shrink ${
                    isSelected
                      ? 'bg-white text-[#1E1818] shadow-[inset_0_-2px_0_#8C3B4D]'
                      : 'text-[#6B5E5B] hover:text-[#1E1818] hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="font-mono-num text-[11px] font-semibold text-[#8C3B4D] shrink-0">
                      {item.num}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold truncate whitespace-nowrap">
                      {beautyCopy.studioDomains[domainId]}
                    </span>
                  </div>
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isSelected ? 'text-[#8C3B4D]' : 'text-[#9A8E8B]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Spotlight Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 min-w-0 relative aspect-[4/3] lg:aspect-auto lg:min-h-[380px] bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden">
              <ResponsivePicture
                asset={SPOTLIGHT_MEDIA[activeSpotlight]}
                alt={currentSpotlight.title}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1818]/65 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 inset-x-4 sm:inset-x-5 flex items-center justify-between gap-3 text-xs text-[#FAF8F7]">
                <span className="inline-flex items-center gap-1.5 font-medium min-w-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#E3C58E] shrink-0" />
                  <span className="truncate">{currentSpotlight.privacyZone}</span>
                </span>
                <span className="font-mono-num text-[11px] text-[#E3C58E] shrink-0">{currentSpotlight.num}</span>
              </div>
            </div>

            <div className="lg:col-span-6 min-w-0 p-4 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 sm:gap-6">
              <div className="space-y-3.5 sm:space-y-4 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#8C3B4D]">
                  <CurrentDomainIcon className="w-4 h-4 shrink-0" />
                  <span>{beautyCopy.studioDomains[activeSpotlight]}</span>
                  <span aria-hidden="true" className="text-[#C7BCB9]">·</span>
                  <span className="text-[#6B5E5B]">{currentSpotlight.privacyZone}</span>
                </div>

                <h3 className="font-display text-xl sm:text-[1.75rem] leading-[1.2] text-[#1E1818] [text-wrap:balance]">
                  {currentSpotlight.title}
                </h3>

                <p className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.6] text-[#4E4341]">{currentSpotlight.desc}</p>

                <ul className="pt-2 divide-y divide-[#EFE8E6] border-t border-[#EFE8E6]">
                  {currentSpotlight.highlights.map((line) => (
                    <li key={line} className="py-2.5 flex items-start gap-2.5 text-xs sm:text-[13px] text-[#1E1818]">
                      <Check className="w-4 h-4 text-[#8C3B4D] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectDomain(activeSpotlight)}
                  className="inline-flex w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full bg-[#8C3B4D] px-5 py-3 text-xs font-semibold text-white hover:bg-[#762E3E] transition-colors whitespace-normal sm:whitespace-nowrap text-center min-h-[44px]"
                >
                  <span>{currentSpotlight.actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onOpenCustomPhoto}
                  className="inline-flex w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-3 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] transition-colors whitespace-normal sm:whitespace-nowrap text-center min-h-[44px]"
                >
                  <Camera className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0" />
                  <span>{beautyCopy.uploadCroppedBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sensory Parfum Quiz & Literary Book Salon (moved directly after Studio Tabs) */}
        <div className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden">
          <div className="p-4 sm:p-8 lg:p-10 border-b border-[#E5DDDB] max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#8C3B4D]">{copy.ritualBand.eyebrow}</p>
            <h2 className="font-display text-[clamp(1.5rem,4.5vw,2.35rem)] leading-[1.18] text-[#1E1818] [text-wrap:balance]">
              {copy.ritualBand.heading}
            </h2>
            <p className="font-editorial text-[16.5px] sm:text-[18.5px] leading-[1.6] text-[#4E4341]">{copy.ritualBand.lead}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDDB] rtl:lg:divide-x-reverse">
            {/* Parfum Quiz Card */}
            <div className="p-4 sm:p-8 lg:p-10 min-w-0 flex flex-col justify-between gap-5 sm:gap-6">
              <div className="space-y-3.5 sm:space-y-4 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-xs font-semibold text-[#8C3B4D]">06.</span>
                  <Droplets className="w-4 h-4 text-[#8C3B4D]" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl text-[#1E1818] [text-wrap:balance]">
                  {copy.ritualBand.perfumeTitle}
                </h3>
                <p className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.6] text-[#4E4341]">{copy.ritualBand.perfumeDesc}</p>
                <ul className="pt-2 divide-y divide-[#EFE8E6] border-t border-[#EFE8E6]">
                  {copy.ritualBand.perfumeHighlights.map((line) => (
                    <li key={line} className="py-2.5 flex items-center gap-2.5 text-xs font-medium text-[#1E1818]">
                      <Check className="w-4 h-4 text-[#8C3B4D] shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onSelectDomain('perfume')}
                className="inline-flex w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full bg-[#8C3B4D] px-5 py-3 text-xs font-semibold text-white hover:bg-[#762E3E] transition-colors sm:self-start whitespace-normal sm:whitespace-nowrap text-center min-h-[44px]"
              >
                <Droplets className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.ritualBand.perfumeCta}</span>
                <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>

            {/* Book Salon Card */}
            <div className="p-4 sm:p-8 lg:p-10 min-w-0 flex flex-col justify-between gap-5 sm:gap-6">
              <div className="space-y-3.5 sm:space-y-4 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-xs font-semibold text-[#8C3B4D]">07.</span>
                  <BookOpen className="w-4 h-4 text-[#8C3B4D]" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl text-[#1E1818] [text-wrap:balance]">
                  {copy.ritualBand.booksTitle}
                </h3>
                <p className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.6] text-[#4E4341]">{copy.ritualBand.booksDesc}</p>
                <ul className="pt-2 divide-y divide-[#EFE8E6] border-t border-[#EFE8E6]">
                  {copy.ritualBand.booksHighlights.map((line) => (
                    <li key={line} className="py-2.5 flex items-center gap-2.5 text-xs font-medium text-[#1E1818]">
                      <Check className="w-4 h-4 text-[#8C3B4D] shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onSelectDomain('books')}
                className="inline-flex w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full border border-[#DFD5D2] bg-[#FAF8F7] px-5 py-3 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] hover:text-[#8C3B4D] transition-colors sm:self-start whitespace-normal sm:whitespace-nowrap text-center min-h-[44px]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0" />
                <span>{copy.ritualBand.booksCta}</span>
                <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* Asymmetric 4-Card Editorial Capabilities Bento */}
        <div className="pt-2 sm:pt-4 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-[clamp(1.5rem,4.5vw,2.3rem)] leading-[1.18] text-[#1E1818] [text-wrap:balance]">
              {copy.capabilitiesHeading}
            </h2>
            <p className="font-editorial text-[16.5px] sm:text-[18.5px] leading-[1.6] text-[#4E4341]">{copy.capabilitiesLead}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            {/* Bento 01 */}
            <article className="lg:col-span-7 min-w-0 rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
              <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
                <ResponsivePicture
                  asset={PHOTO_CAPTURE_ASSET}
                  alt={copy.capabilities[0].title}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-4 sm:p-8 flex-1 flex flex-col justify-between gap-5 sm:gap-6 min-w-0">
                <div className="space-y-3.5 sm:space-y-4 min-w-0">
                  <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[0].num}</div>
                  <h3 className="font-display text-xl sm:text-2xl text-[#1E1818] [text-wrap:balance]">
                    {copy.capabilities[0].title}
                  </h3>
                  <p className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.6] text-[#4E4341]">{copy.capabilities[0].desc}</p>

                  <div className="pt-4 border-t border-[#E5DDDB] space-y-2.5">
                    <div className="text-xs font-semibold tracking-[0.02em] text-[#1E1818]">
                      {copy.photoHowToTitle}
                    </div>
                    <ol className="divide-y divide-[#EFE8E6]">
                      {copy.photoHowToSteps.map((step) => (
                        <li
                          key={step.num}
                          className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-[26px_1fr] gap-3 items-baseline"
                        >
                          <span className="font-mono-num text-xs font-semibold text-[#8C3B4D] tabular-nums">
                            {step.num}
                          </span>
                          <div className="space-y-0.5">
                            <div className="text-xs font-semibold text-[#1E1818]">{step.title}</div>
                            <p className="text-xs leading-[1.58] text-[#5C504E]">{step.detail}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenCustomPhoto}
                  className="inline-flex w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-2.5 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D] hover:bg-[#8C3B4D] hover:text-white transition-colors min-h-[42px] whitespace-normal sm:whitespace-nowrap text-center sm:self-start"
                >
                  <Camera className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.capabilities[0].actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </article>

            {/* Bento 02 */}
            <article className="lg:col-span-5 min-w-0 rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
                <ResponsivePicture
                  asset={JEWELRY_ASSET}
                  alt={copy.capabilities[1].title}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-4 sm:p-8 flex-1 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 sm:space-y-4 min-w-0">
                  <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[1].num}</div>
                  <h3 className="font-display text-xl sm:text-2xl text-[#1E1818] [text-wrap:balance]">
                    {copy.capabilities[1].title}
                  </h3>
                  <p className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.6] text-[#4E4341]">{copy.capabilities[1].desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDomain('jewelry')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] pt-1 self-start text-start whitespace-normal sm:whitespace-nowrap"
                >
                  <span>{copy.capabilities[1].actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </article>

            {/* Bento 03 */}
            <article className="lg:col-span-5 min-w-0 rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
                <ResponsivePicture
                  asset={HAIR_ASSET}
                  alt={copy.capabilities[2].title}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-4 sm:p-8 flex-1 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 sm:space-y-4 min-w-0">
                  <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[2].num}</div>
                  <h3 className="font-display text-xl sm:text-2xl text-[#1E1818] [text-wrap:balance]">
                    {copy.capabilities[2].title}
                  </h3>
                  <p className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.6] text-[#4E4341]">{copy.capabilities[2].desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDomain('hair')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] pt-1 self-start text-start whitespace-normal sm:whitespace-nowrap"
                >
                  <span>{copy.capabilities[2].actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </article>

            {/* Bento 04 */}
            <article className="lg:col-span-7 min-w-0 rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
              <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
                <ResponsivePicture
                  asset={LIPS_EYES_ASSET}
                  alt={copy.capabilities[3].title}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-4 sm:p-8 flex-1 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-3.5 sm:space-y-4 min-w-0">
                  <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[3].num}</div>
                  <h3 className="font-display text-xl sm:text-2xl text-[#1E1818] [text-wrap:balance]">
                    {copy.capabilities[3].title}
                  </h3>
                  <p className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.6] text-[#4E4341]">{copy.capabilities[3].desc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectDomain('lips')}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] text-start whitespace-normal sm:whitespace-nowrap"
                  >
                    <span>{beautyCopy.studioDomains.lips}</span>
                    <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectDomain('eyes')}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E1818] hover:text-[#8C3B4D] text-start whitespace-normal sm:whitespace-nowrap"
                  >
                    <span>{copy.capabilities[3].actionLabel}</span>
                    <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3. My Beauty Vault + Workflow + Verified Proof */}
      <section className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-10 py-8 sm:py-10 lg:py-16 space-y-10 sm:space-y-12">
        {/* Beauty Vault Feature Strip */}
        <div className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden">
          <div className="p-4 sm:p-8 lg:p-10 border-b border-[#E5DDDB] flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
            <div className="max-w-2xl space-y-2.5 min-w-0">
              <p className="text-xs font-semibold tracking-[0.04em] text-[#8C3B4D]">{copy.vaultEyebrow}</p>
              <h2 className="font-display text-[clamp(1.5rem,4.5vw,2.35rem)] leading-[1.18] text-[#1E1818] [text-wrap:balance]">
                {copy.vaultHeading}
              </h2>
              <p className="font-editorial text-[16.5px] sm:text-[18.5px] leading-[1.6] text-[#4E4341]">{copy.vaultLead}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenVault('lookbook')}
              className="inline-flex w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full border border-[#DFD5D2] bg-[#FAF8F7] px-5 py-3 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] hover:text-[#8C3B4D] transition-colors whitespace-normal sm:whitespace-nowrap text-center sm:self-start lg:self-auto min-h-[44px]"
            >
              <BookmarkCheck className="w-4 h-4 text-[#8C3B4D] shrink-0" />
              <span>{beautyCopy.navVault}</span>
              <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDDB] rtl:lg:divide-x-reverse">
            {copy.vaultPillars.map((pillar) => {
              const Icon = VAULT_ICONS[pillar.tab];
              return (
                <div key={pillar.tab} className="p-4 sm:p-8 min-w-0 flex flex-col justify-between gap-5 sm:gap-6">
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-xs font-semibold text-[#8C3B4D]">{pillar.num}</span>
                      <Icon className="w-4 h-4 text-[#8C3B4D]" />
                    </div>
                    <h3 className="font-display text-xl text-[#1E1818] [text-wrap:balance]">{pillar.title}</h3>
                    <p className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.58] text-[#4E4341]">{pillar.detail}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenVault(pillar.tab)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] self-start text-start whitespace-normal sm:whitespace-nowrap"
                  >
                    <span>{pillar.actionLabel}</span>
                    <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workflow & Verified Salon Proof (only shown when verified testimonials exist) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
          {/* Workflow List */}
          <div className={`${verifiedTestimonials.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'} min-w-0 space-y-6`}>
            <h2 className="font-display text-[clamp(1.5rem,4.5vw,2.2rem)] leading-[1.2] text-[#1E1818] [text-wrap:balance]">
              {copy.workflowHeading}
            </h2>
            <div className="divide-y divide-[#E5DDDB] border-t border-b border-[#E5DDDB]">
              {copy.steps.map((step) => (
                <div key={step.num} className="py-4 sm:py-5 grid grid-cols-[36px_1fr] sm:grid-cols-[44px_1fr] gap-3 sm:gap-4 items-baseline">
                  <span className="font-mono-num text-sm font-semibold text-[#8C3B4D]">{step.num}</span>
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-base font-semibold text-[#1E1818]">{step.title}</h3>
                    <p className="text-sm leading-[1.65] text-[#5C504E]">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Proof from Supabase */}
          {verifiedTestimonials.length > 0 && (
            <div className="lg:col-span-6 min-w-0 space-y-5">
              {verifiedTestimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white p-5 sm:p-7 space-y-4"
                >
                  <p className="font-editorial italic text-[18px] sm:text-[19px] leading-[1.6] text-[#1E1818]">“{item.quote}”</p>
                  <footer className="text-xs text-[#6B5E5B]">
                    <span className="font-semibold text-[#1E1818]">{item.author}</span>
                    {item.role ? (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{item.role}</span>
                      </>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>

        {/* Free Press-On Size Guide Email Lead Capture */}
        <div className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white p-4 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D]">
              <Ruler className="w-4 h-4 shrink-0" />
              <span>Press-On Nail Sizing</span>
            </div>
            <h2 className="font-display text-xl sm:text-[1.85rem] leading-[1.2] text-[#1E1818]">
              Get the free Press-On size guide
            </h2>
            <p className="font-editorial text-[16.5px] sm:text-[18px] text-[#4E4341] leading-[1.58]">
              Calibrated millimeter-to-tip chart for #0 through #9 press-on sets plus our bank-card optical sizer inside the studio.
            </p>
          </div>

          <div className="lg:col-span-6 min-w-0">
            {leadSubmitted ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Guide request saved. Open the calibrated sizer below anytime.</span>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterStudio('press_on_sizer')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:underline"
                >
                  <span>Open Press-On Sizer Tool</span>
                  <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1 min-w-0">
                    <Mail className="w-4 h-4 text-[#6B5E5B] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      placeholder="you@example.com"
                      aria-label="Email address for free Press-On size guide"
                      className="w-full rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] ps-10 pe-3.5 py-3 text-sm text-[#1E1818] focus:border-[#8C3B4D] focus:outline-none min-h-[46px]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={leadBusy}
                    className="rounded-xl bg-[#8C3B4D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#762E3E] transition-colors disabled:opacity-60 whitespace-normal sm:whitespace-nowrap text-center min-h-[46px]"
                  >
                    {leadBusy ? 'Sending...' : 'Send size guide'}
                  </button>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#5C504E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leadConsent}
                    onChange={(e) => setLeadConsent(e.target.checked)}
                    className="mt-0.5 accent-[#8C3B4D] w-4 h-4 rounded shrink-0"
                  />
                  <span>
                    Optional: yes, email me the Press-On size guide and seasonal nail harmony updates (marketing consent).
                  </span>
                </label>

                {leadError && <p className="text-xs font-medium text-[#8C3B4D]">{leadError}</p>}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 4. Focused Conversion / Pricing Band */}
      <section
        id="pricing-section"
        className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-10 pb-12 lg:pb-20 scroll-mt-20"
      >
        <div className="rounded-2xl sm:rounded-3xl bg-[#1E1818] text-[#FAF8F7] p-4 sm:p-10 lg:p-12 space-y-6 sm:space-y-8 border border-[#322929]">
          <div className="max-w-2xl space-y-3 min-w-0">
            <p className="text-xs font-medium tracking-[0.04em] text-[#E3C58E]">{copy.ctaBandEyebrow}</p>
            <h2 className="font-display text-[clamp(1.55rem,5vw,2.65rem)] leading-[1.15] text-white [text-wrap:balance]">
              {copy.ctaBandTitle}
            </h2>
            <p className="font-editorial text-[16.5px] sm:text-[19px] leading-[1.58] text-[#E6DDD9] tracking-[0.005em]">
              {copy.ctaBandSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            {/* Free Column */}
            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 sm:p-6 min-w-0 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                  <h3 className="text-base font-semibold text-white tracking-[0.01em]">{copy.ctaFreeTitle}</h3>
                  <span className="font-mono-num text-sm text-[#DDD3D0]">{t.freePlan}</span>
                </div>
                <p className="text-xs font-medium text-[#E3C58E]">
                  2 saved looks · 2 scheduled sessions · watermarked tech card preview
                </p>
                <ul className="space-y-2.5 text-sm text-[#DDD3D0]">
                  {copy.ctaFreeItems.map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#C5A267] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onEnterStudio('basic_studio')}
                className="w-full rounded-xl border border-white/25 bg-transparent px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors min-h-[46px]"
              >
                {copy.ctaEnterStudioBtn}
              </button>
            </div>

            {/* Pro Column */}
            <div className="rounded-2xl border border-[#C5A267]/45 bg-[#2A2021] p-4 sm:p-6 min-w-0 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 sm:gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-white tracking-[0.01em] inline-flex items-center gap-2">
                      <Crown className="w-4 h-4 text-[#E3C58E] shrink-0" />
                      <span>{copy.ctaProTitle}</span>
                    </h3>
                    <p className="text-xs text-[#E3C58E] mt-1">
                      {trialEligible && trialDays > 0 ? '5-day free trial · ' : ''}Cancel anytime
                    </p>
                  </div>
                  <div className="text-end shrink-0">
                    <span className="font-mono-num text-lg font-semibold text-[#E3C58E] tabular-nums">
                      {priceDisplay}
                    </span>
                    <span className="text-xs text-[#DDD3D0]"> {priceSuffix}</span>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-[#F1EAE8]">
                  {copy.ctaProItems.map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#E3C58E] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2.5">
                {!isPro && (
                  <p className="text-xs text-[#DDD3D0] leading-relaxed">
                    {trialEligible && trialDays > 0
                      ? `Start 5 days free, then ${priceDisplay}/month. Renews automatically until cancelled. Cancel anytime in Account > Manage subscription.`
                      : `${priceDisplay}/month. Renews automatically until cancelled. Cancel anytime in Account > Manage subscription.`}
                  </p>
                )}
                <button
                  type="button"
                  onClick={isPro ? () => onEnterStudio('tech_card') : onOpenPricing}
                  className="w-full rounded-xl bg-[#8C3B4D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#9E465A] transition-colors min-h-[46px]"
                >
                  {isPro
                    ? t.proActive
                    : trialEligible && trialDays > 0
                      ? 'Start 5-day free trial'
                      : `${copy.ctaUpgradeBtn} · ${priceDisplay}${priceSuffix}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Quiet Editorial Footer */}
      <footer className="border-t border-[#E5DDDB] bg-white/60">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#6B5E5B]">
          <div className="space-y-1 min-w-0">
            <div className="font-display text-lg text-[#1E1818]">
              {brandName === 'Ime Beauty' ? (
                <span>
                  Ime <span className="text-[#8C3B4D] italic font-normal">Beauty</span>
                </span>
              ) : (
                <span>{brandName}</span>
              )}
            </div>
            <p>{copy.footerTagline}</p>
          </div>

          <div className="w-full sm:w-auto grid grid-cols-2 gap-x-3 gap-y-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-5 font-medium text-[#1E1818]">
            <button type="button" onClick={() => onSelectDomain('nails')} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {beautyCopy.studioDomains.nails}
            </button>
            <button type="button" onClick={() => onSelectDomain('jewelry')} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {beautyCopy.studioDomains.jewelry}
            </button>
            <button type="button" onClick={() => onSelectDomain('hair')} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {beautyCopy.studioDomains.hair}
            </button>
            <button type="button" onClick={() => onSelectDomain('lips')} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {beautyCopy.studioDomains.lips}
            </button>
            <button type="button" onClick={() => onSelectDomain('eyes')} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {beautyCopy.studioDomains.eyes}
            </button>
            <button type="button" onClick={() => onSelectDomain('perfume')} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {beautyCopy.studioDomains.perfume}
            </button>
            <button type="button" onClick={() => onSelectDomain('books')} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {beautyCopy.studioDomains.books}
            </button>
            <button type="button" onClick={() => onOpenVault('lookbook')} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {beautyCopy.navVault}
            </button>
            <button type="button" onClick={onOpenPricing} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {t.navPricing}
            </button>
            <button type="button" onClick={onOpenAccount} className="text-start hover:text-[#8C3B4D] leading-snug sm:whitespace-nowrap">
              {t.navAccount}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onOpenLegal('privacy');
              }}
              className="hover:text-[#8C3B4D]"
            >
              Privacy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onOpenLegal('terms');
              }}
              className="hover:text-[#8C3B4D]"
            >
              Terms
            </a>
            <a
              href="/refunds"
              onClick={(e) => {
                e.preventDefault();
                onOpenLegal('refunds');
              }}
              className="hover:text-[#8C3B4D]"
            >
              Refunds
            </a>
            <a
              href="/cookies"
              onClick={(e) => {
                e.preventDefault();
                onOpenLegal('cookies');
              }}
              className="hover:text-[#8C3B4D]"
            >
              Cookies
            </a>
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="hover:text-[#8C3B4D]"
            >
              Cookie settings
            </button>
            {showUsPrivacyLink && (
              <button
                type="button"
                onClick={() => {
                  onDoNotSell();
                  setUsOptOutSaved(true);
                }}
                className="hover:text-[#8C3B4D]"
              >
                {optedOutActive
                  ? 'Marketing trackers disabled (US Opt-Out)'
                  : 'Do Not Sell or Share My Personal Information'}
              </button>
            )}
            <span>{copy.footerCopyright}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
