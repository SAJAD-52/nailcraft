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
    <div className="w-full">
      {/* 1. Editorial Split Hero & KPI Strip */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-10 lg:pt-14 pb-10 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Copy & Action Column */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-7 py-1">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.04em] text-[#6B5E5B]">
                <span>{copy.heroKicker}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#8C3B4D] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{beautyCopy.privacyBadge}</span>
                </span>
              </div>

              <h1 className="font-display text-[clamp(2.2rem,3.9vw,3.6rem)] leading-[1.11] tracking-[-0.015em] text-[#1E1818] [text-wrap:balance]">
                {copy.heroTitle}
              </h1>

              <p className="text-[15px] sm:text-base leading-[1.68] text-[#5C504E] max-w-xl">
                {copy.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onEnterStudio('basic_studio')}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#8C3B4D] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(140,59,77,0.22)] hover:bg-[#762E3E] transition-all duration-200 active:scale-[0.98] whitespace-nowrap min-h-[48px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B4D]/40"
                >
                  <span>{copy.heroPrimaryCta}</span>
                  <ArrowIcon className="w-4 h-4" />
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
                  className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-white px-5 py-3.5 text-sm font-medium text-[#1E1818] hover:border-[#8C3B4D] transition-colors whitespace-nowrap min-h-[48px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B4D]/30"
                >
                  <Sparkles className="w-4 h-4 text-[#8C3B4D]" />
                  <span>{copy.heroSecondaryCta}</span>
                </button>
              </div>
            </div>

            {/* Interactive Quick-Try Signature Shades */}
            <div className="pt-5 border-t border-[#E5DDDB] space-y-3">
              <p className="text-xs font-medium text-[#6B5E5B]">{copy.heroQuickTryLabel}</p>
              <div className="flex flex-wrap items-center gap-2.5">
                {HERO_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => onEnterStudio('basic_studio', { color: swatch.hex, label: swatch.label })}
                    className="group inline-flex items-center gap-2.5 rounded-xl border border-[#E5DDDB] bg-white px-3.5 py-2 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] transition-colors min-h-[42px]"
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/15 shrink-0 transition-transform duration-150 group-hover:scale-110"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="whitespace-nowrap">{swatch.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Editorial Still-Life Visual Frame + 6s Looping Studio Motion Preview */}
          <div className="lg:col-span-6 min-h-[340px] sm:min-h-[440px]">
            <div className="relative w-full h-full min-h-[340px] sm:min-h-[440px] rounded-3xl overflow-hidden border border-[#E5DDDB] bg-gradient-to-br from-[#F1EBEA] to-[#E4D9D5]">
              <ResponsivePicture
                asset={HERO_BEAUTY_ASSET}
                alt={copy.heroCardCaption}
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1818]/80 via-[#1E1818]/10 to-transparent pointer-events-none" />

              {/* 6-Second Muted Looping Studio Demo Video */}
              <div className="absolute top-4 end-4 w-36 sm:w-44 aspect-[4/3] rounded-2xl overflow-hidden border border-white/45 bg-[#1E1818] shadow-[0_12px_28px_rgba(30,24,24,0.35)]">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  width={640}
                  height={480}
                  poster="/images/hero-beauty-800.webp"
                  aria-label="NailCraft Studio live hand color preview"
                  className="w-full h-full object-cover"
                >
                  <source src="/hero-demo.mp4" type="video/mp4" />
                </video>
                <span className="absolute bottom-1.5 start-2 rounded bg-[#1E1818]/75 px-1.5 py-0.5 text-[10px] font-medium text-[#FAF8F7]">
                  Live Studio Demo
                </span>
              </div>

              <div className="absolute bottom-5 inset-x-5 sm:inset-x-6 flex flex-wrap items-end justify-between gap-4 text-[#FAF8F7]">
                <div className="space-y-1">
                  <div className="text-[11px] font-medium tracking-[0.04em] text-[#E3C58E]">
                    {copy.heroHarmonyTag}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-white/95">
                    <span className="w-3 h-3 rounded-full bg-[#7A1E32] border border-white/50 shrink-0" />
                    <span>{copy.heroCardCaption}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterStudio('basic_studio')}
                  className="text-xs font-semibold text-[#E3C58E] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  {copy.heroPrimaryCta}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Hairline KPI Row */}
        <div className="mt-10 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 border-y border-[#E5DDDB] bg-white/75 divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDDB] rtl:lg:divide-x-reverse">
          {copy.kpis.map((item) => (
            <div key={item.label} className="px-4 sm:px-6 py-5 space-y-1">
              <div className="font-mono-num text-xl sm:text-2xl font-semibold text-[#1E1818] tabular-nums">
                {item.value}
              </div>
              <div className="text-xs font-semibold text-[#1E1818]">{item.label}</div>
              <div className="text-xs text-[#6B5E5B]">{item.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Interactive 5-Studio Spotlight & Sensory Rituals */}
      <section
        id="studio-spotlights"
        className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-10 scroll-mt-20"
      >
        {/* Section Heading + Privacy Subnote */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-display text-[clamp(1.75rem,2.9vw,2.55rem)] leading-[1.16] text-[#1E1818] [text-wrap:balance]">
              {copy.studiosHeading}
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#5C504E]">{copy.studiosLead}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#6B5E5B] max-w-md">
            <ShieldCheck className="w-4 h-4 text-[#8C3B4D] shrink-0" />
            <span>{beautyCopy.privacySubnote}</span>
          </div>
        </div>

        {/* Interactive 5-Studio Segmented Switcher & Spotlight Stage */}
        <div className="rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden">
          {/* Segmented Tab Row */}
          <div
            role="tablist"
            aria-label={copy.studiosHeading}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-b border-[#E5DDDB] divide-y sm:divide-y-0 sm:divide-x divide-[#E5DDDB] rtl:sm:divide-x-reverse bg-[#FAF8F7]"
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
                  className={`px-4 sm:px-5 py-4 text-start transition-colors flex items-center justify-between gap-2 min-h-[58px] ${
                    isSelected
                      ? 'bg-white text-[#1E1818] shadow-[inset_0_-2px_0_#8C3B4D]'
                      : 'text-[#6B5E5B] hover:text-[#1E1818] hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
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
            <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto lg:min-h-[380px] bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden">
              <ResponsivePicture
                asset={SPOTLIGHT_MEDIA[activeSpotlight]}
                alt={currentSpotlight.title}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1818]/65 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 inset-x-5 flex items-center justify-between gap-3 text-xs text-[#FAF8F7]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#E3C58E] shrink-0" />
                  <span>{currentSpotlight.privacyZone}</span>
                </span>
                <span className="font-mono-num text-[11px] text-[#E3C58E]">{currentSpotlight.num}</span>
              </div>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#8C3B4D]">
                  <CurrentDomainIcon className="w-4 h-4 shrink-0" />
                  <span>{beautyCopy.studioDomains[activeSpotlight]}</span>
                  <span aria-hidden="true" className="text-[#C7BCB9]">·</span>
                  <span className="text-[#6B5E5B]">{currentSpotlight.privacyZone}</span>
                </div>

                <h3 className="font-display text-2xl sm:text-[1.75rem] leading-[1.2] text-[#1E1818] [text-wrap:balance]">
                  {currentSpotlight.title}
                </h3>

                <p className="text-sm leading-[1.68] text-[#5C504E]">{currentSpotlight.desc}</p>

                <ul className="pt-2 divide-y divide-[#EFE8E6] border-t border-[#EFE8E6]">
                  {currentSpotlight.highlights.map((line) => (
                    <li key={line} className="py-2.5 flex items-start gap-2.5 text-xs sm:text-[13px] text-[#1E1818]">
                      <Check className="w-4 h-4 text-[#8C3B4D] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectDomain(activeSpotlight)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#8C3B4D] px-5 py-3 text-xs font-semibold text-white hover:bg-[#762E3E] transition-colors whitespace-nowrap min-h-[44px]"
                >
                  <span>{currentSpotlight.actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onOpenCustomPhoto}
                  className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-3 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] transition-colors whitespace-nowrap min-h-[44px]"
                >
                  <Camera className="w-3.5 h-3.5 text-[#8C3B4D]" />
                  <span>{beautyCopy.uploadCroppedBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sensory Parfum Quiz & Literary Book Salon (moved directly after Studio Tabs) */}
        <div className="rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden">
          <div className="p-6 sm:p-8 lg:p-10 border-b border-[#E5DDDB] max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#8C3B4D]">{copy.ritualBand.eyebrow}</p>
            <h2 className="font-display text-[clamp(1.65rem,2.7vw,2.35rem)] leading-[1.18] text-[#1E1818] [text-wrap:balance]">
              {copy.ritualBand.heading}
            </h2>
            <p className="text-sm sm:text-[15px] leading-[1.65] text-[#5C504E]">{copy.ritualBand.lead}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDDB] rtl:lg:divide-x-reverse">
            {/* Parfum Quiz Card */}
            <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-xs font-semibold text-[#8C3B4D]">06.</span>
                  <Droplets className="w-4 h-4 text-[#8C3B4D]" />
                </div>
                <h3 className="font-display text-2xl text-[#1E1818] [text-wrap:balance]">
                  {copy.ritualBand.perfumeTitle}
                </h3>
                <p className="text-sm leading-[1.68] text-[#5C504E]">{copy.ritualBand.perfumeDesc}</p>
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
                className="inline-flex items-center gap-2 rounded-full bg-[#8C3B4D] px-5 py-3 text-xs font-semibold text-white hover:bg-[#762E3E] transition-colors self-start whitespace-nowrap min-h-[44px]"
              >
                <Droplets className="w-3.5 h-3.5" />
                <span>{copy.ritualBand.perfumeCta}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Book Salon Card */}
            <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-xs font-semibold text-[#8C3B4D]">07.</span>
                  <BookOpen className="w-4 h-4 text-[#8C3B4D]" />
                </div>
                <h3 className="font-display text-2xl text-[#1E1818] [text-wrap:balance]">
                  {copy.ritualBand.booksTitle}
                </h3>
                <p className="text-sm leading-[1.68] text-[#5C504E]">{copy.ritualBand.booksDesc}</p>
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
                className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-[#FAF8F7] px-5 py-3 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] hover:text-[#8C3B4D] transition-colors self-start whitespace-nowrap min-h-[44px]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#8C3B4D]" />
                <span>{copy.ritualBand.booksCta}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Asymmetric 4-Card Editorial Capabilities Bento */}
        <div className="pt-4 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-[clamp(1.65rem,2.6vw,2.3rem)] leading-[1.18] text-[#1E1818] [text-wrap:balance]">
              {copy.capabilitiesHeading}
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#5C504E]">{copy.capabilitiesLead}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Bento 01 */}
            <article className="lg:col-span-7 rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
              <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
                <ResponsivePicture
                  asset={PHOTO_CAPTURE_ASSET}
                  alt={copy.capabilities[0].title}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[0].num}</div>
                  <h3 className="font-display text-2xl text-[#1E1818] [text-wrap:balance]">
                    {copy.capabilities[0].title}
                  </h3>
                  <p className="text-sm leading-[1.68] text-[#5C504E]">{copy.capabilities[0].desc}</p>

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
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-2.5 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D] hover:bg-[#8C3B4D] hover:text-white transition-colors min-h-[42px] whitespace-nowrap self-start"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{copy.capabilities[0].actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            {/* Bento 02 */}
            <article className="lg:col-span-5 rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
                <ResponsivePicture
                  asset={JEWELRY_ASSET}
                  alt={copy.capabilities[1].title}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[1].num}</div>
                  <h3 className="font-display text-2xl text-[#1E1818] [text-wrap:balance]">
                    {copy.capabilities[1].title}
                  </h3>
                  <p className="text-sm leading-[1.68] text-[#5C504E]">{copy.capabilities[1].desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDomain('jewelry')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] pt-1 self-start whitespace-nowrap"
                >
                  <span>{copy.capabilities[1].actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            {/* Bento 03 */}
            <article className="lg:col-span-5 rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
                <ResponsivePicture
                  asset={HAIR_ASSET}
                  alt={copy.capabilities[2].title}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[2].num}</div>
                  <h3 className="font-display text-2xl text-[#1E1818] [text-wrap:balance]">
                    {copy.capabilities[2].title}
                  </h3>
                  <p className="text-sm leading-[1.68] text-[#5C504E]">{copy.capabilities[2].desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDomain('hair')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] pt-1 self-start whitespace-nowrap"
                >
                  <span>{copy.capabilities[2].actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            {/* Bento 04 */}
            <article className="lg:col-span-7 rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
              <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
                <ResponsivePicture
                  asset={LIPS_EYES_ASSET}
                  alt={copy.capabilities[3].title}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[3].num}</div>
                  <h3 className="font-display text-2xl text-[#1E1818] [text-wrap:balance]">
                    {copy.capabilities[3].title}
                  </h3>
                  <p className="text-sm leading-[1.68] text-[#5C504E]">{copy.capabilities[3].desc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectDomain('lips')}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] whitespace-nowrap"
                  >
                    <span>{beautyCopy.studioDomains.lips}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectDomain('eyes')}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E1818] hover:text-[#8C3B4D] whitespace-nowrap"
                  >
                    <span>{copy.capabilities[3].actionLabel}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3. My Beauty Vault + Workflow + Verified Proof */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-12">
        {/* Beauty Vault Feature Strip */}
        <div className="rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden">
          <div className="p-6 sm:p-8 lg:p-10 border-b border-[#E5DDDB] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-semibold tracking-[0.04em] text-[#8C3B4D]">{copy.vaultEyebrow}</p>
              <h2 className="font-display text-[clamp(1.65rem,2.7vw,2.35rem)] leading-[1.18] text-[#1E1818] [text-wrap:balance]">
                {copy.vaultHeading}
              </h2>
              <p className="text-sm sm:text-[15px] leading-[1.65] text-[#5C504E]">{copy.vaultLead}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenVault('lookbook')}
              className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-[#FAF8F7] px-5 py-3 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] hover:text-[#8C3B4D] transition-colors whitespace-nowrap self-start lg:self-auto min-h-[44px]"
            >
              <BookmarkCheck className="w-4 h-4 text-[#8C3B4D]" />
              <span>{beautyCopy.navVault}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDDB] rtl:lg:divide-x-reverse">
            {copy.vaultPillars.map((pillar) => {
              const Icon = VAULT_ICONS[pillar.tab];
              return (
                <div key={pillar.tab} className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-xs font-semibold text-[#8C3B4D]">{pillar.num}</span>
                      <Icon className="w-4 h-4 text-[#8C3B4D]" />
                    </div>
                    <h3 className="font-display text-xl text-[#1E1818] [text-wrap:balance]">{pillar.title}</h3>
                    <p className="text-sm leading-[1.65] text-[#5C504E]">{pillar.detail}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenVault(pillar.tab)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] self-start whitespace-nowrap"
                  >
                    <span>{pillar.actionLabel}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workflow & Verified Salon Proof (only shown when verified testimonials exist) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Workflow List */}
          <div className={`${verifiedTestimonials.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-6`}>
            <h2 className="font-display text-[clamp(1.6rem,2.5vw,2.2rem)] leading-[1.2] text-[#1E1818] [text-wrap:balance]">
              {copy.workflowHeading}
            </h2>
            <div className="divide-y divide-[#E5DDDB] border-t border-b border-[#E5DDDB]">
              {copy.steps.map((step) => (
                <div key={step.num} className="py-5 grid grid-cols-[44px_1fr] gap-4 items-baseline">
                  <span className="font-mono-num text-sm font-semibold text-[#8C3B4D]">{step.num}</span>
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-[#1E1818]">{step.title}</h3>
                    <p className="text-sm leading-[1.65] text-[#5C504E]">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Proof from Supabase */}
          {verifiedTestimonials.length > 0 && (
            <div className="lg:col-span-6 space-y-5">
              {verifiedTestimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-7 space-y-4"
                >
                  <p className="text-[15px] leading-[1.7] text-[#1E1818]">“{item.quote}”</p>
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
        <div className="rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D]">
              <Ruler className="w-4 h-4 shrink-0" />
              <span>Press-On Nail Sizing</span>
            </div>
            <h2 className="font-display text-2xl sm:text-[1.85rem] leading-[1.2] text-[#1E1818]">
              Get the free Press-On size guide
            </h2>
            <p className="text-sm text-[#5C504E] leading-relaxed">
              Calibrated millimeter-to-tip chart for #0 through #9 press-on sets plus our bank-card optical sizer inside the studio.
            </p>
          </div>

          <div className="lg:col-span-6">
            {leadSubmitted ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <Check className="w-4 h-4 text-emerald-700" />
                  <span>Guide request saved. Open the calibrated sizer below anytime.</span>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterStudio('press_on_sizer')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:underline"
                >
                  <span>Open Press-On Sizer Tool</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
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
                    className="rounded-xl bg-[#8C3B4D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#762E3E] transition-colors disabled:opacity-60 whitespace-nowrap min-h-[46px]"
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
        className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pb-14 lg:pb-20 scroll-mt-20"
      >
        <div className="rounded-3xl bg-[#1E1818] text-[#FAF8F7] p-7 sm:p-10 lg:p-12 space-y-8 border border-[#322929]">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-[0.04em] text-[#E3C58E]">{copy.ctaBandEyebrow}</p>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.15] text-white [text-wrap:balance]">
              {copy.ctaBandTitle}
            </h2>
            <p className="text-sm sm:text-[15px] leading-[1.65] text-[#DDD3D0] tracking-[0.01em]">
              {copy.ctaBandSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Free Column */}
            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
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
                className="w-full rounded-xl border border-white/25 bg-transparent py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors min-h-[46px]"
              >
                {copy.ctaEnterStudioBtn}
              </button>
            </div>

            {/* Pro Column */}
            <div className="rounded-2xl border border-[#C5A267]/45 bg-[#2A2021] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-white tracking-[0.01em] inline-flex items-center gap-2">
                      <Crown className="w-4 h-4 text-[#E3C58E]" />
                      <span>{copy.ctaProTitle}</span>
                    </h3>
                    <p className="text-xs text-[#E3C58E] mt-1">
                      {trialDays > 0 ? `${trialDays}-day free trial · ` : ''}Cancel anytime
                    </p>
                  </div>
                  <div className="text-end">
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
              <button
                type="button"
                onClick={isPro ? () => onEnterStudio('tech_card') : onOpenPricing}
                className="w-full rounded-xl bg-[#8C3B4D] py-3 text-sm font-semibold text-white hover:bg-[#9E465A] transition-colors min-h-[46px]"
              >
                {isPro
                  ? t.proActive
                  : trialDays > 0
                    ? `Start ${trialDays}-day free trial · ${priceDisplay}${priceSuffix}`
                    : `${copy.ctaUpgradeBtn} · ${priceDisplay}${priceSuffix}`}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Quiet Editorial Footer */}
      <footer className="border-t border-[#E5DDDB] bg-white/60">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#6B5E5B]">
          <div className="space-y-1">
            <div className="font-display text-lg text-[#1E1818]">{brandName}</div>
            <p>{copy.footerTagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-medium text-[#1E1818]">
            <button type="button" onClick={() => onSelectDomain('nails')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {beautyCopy.studioDomains.nails}
            </button>
            <button type="button" onClick={() => onSelectDomain('jewelry')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {beautyCopy.studioDomains.jewelry}
            </button>
            <button type="button" onClick={() => onSelectDomain('hair')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {beautyCopy.studioDomains.hair}
            </button>
            <button type="button" onClick={() => onSelectDomain('lips')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {beautyCopy.studioDomains.lips}
            </button>
            <button type="button" onClick={() => onSelectDomain('eyes')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {beautyCopy.studioDomains.eyes}
            </button>
            <button type="button" onClick={() => onSelectDomain('perfume')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {beautyCopy.studioDomains.perfume}
            </button>
            <button type="button" onClick={() => onSelectDomain('books')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {beautyCopy.studioDomains.books}
            </button>
            <button type="button" onClick={() => onOpenVault('lookbook')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {beautyCopy.navVault}
            </button>
            <button type="button" onClick={onOpenPricing} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {t.navPricing}
            </button>
            <button type="button" onClick={onOpenAccount} className="hover:text-[#8C3B4D] whitespace-nowrap">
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
