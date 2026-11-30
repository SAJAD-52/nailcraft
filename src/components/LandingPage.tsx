import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Camera,
  Check,
  Crown,
  Eye,
  Gem,
  Palette,
  Scissors,
  ShieldCheck,
  Smile,
  Sparkles,
} from 'lucide-react';
import heroNailImg from '../assets/images/hero_nail_atelier_1795979283132.jpg';
import shadePaletteImg from '../assets/images/bento_shade_palette_1795979283212.jpg';
import photoCaptureImg from '../assets/images/bento_photo_capture_1795979917070.jpg';
import salonAtelierImg from '../assets/images/bento_salon_atelier_1795979283251.jpg';
import pediSpaImg from '../assets/images/bento_pedi_spa_1795979284431.jpg';
import { BEAUTY_TRANSLATIONS } from '../i18n/beautyTranslations';
import { LANDING_TRANSLATIONS } from '../i18n/landingTranslations';
import { TranslationDict } from '../i18n/translations';
import { CurrencyCode, LanguageCode, StudioDomainId, StudioToolId } from '../types/studio';
import { CURRENCIES } from '../utils/currency';

interface LandingPageProps {
  brandName: string;
  language: LanguageCode;
  currency: CurrencyCode;
  isPro: boolean;
  dir: 'ltr' | 'rtl';
  t: TranslationDict;
  onEnterStudio: (tool?: StudioToolId, presetColor?: { color: string; label: string }) => void;
  onSelectDomain: (domain: StudioDomainId) => void;
  onOpenVault: (tab?: 'lookbook' | 'beautyId' | 'planner') => void;
  onOpenCustomPhoto: () => void;
  onOpenPricing: () => void;
  onOpenAccount: () => void;
}

const HERO_SWATCHES = [
  { hex: '#7A1E32', label: 'OPI · Malaga Wine' },
  { hex: '#EDE6E3', label: 'CND · Negligee Pearl' },
  { hex: '#A86470', label: 'DND · Rosewood Mauve' },
  { hex: '#3B2823', label: 'Gelish · Espresso' },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  brandName,
  language,
  currency,
  isPro,
  dir,
  t,
  onEnterStudio,
  onSelectDomain,
  onOpenVault,
  onOpenCustomPhoto,
  onOpenPricing,
  onOpenAccount,
}) => {
  const copy = LANDING_TRANSLATIONS[language];
  const beautyCopy = BEAUTY_TRANSLATIONS[language];
  const priceFormatted = CURRENCIES[currency].proPriceFormatted;
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const studioSuiteCards: Array<{
    id: StudioDomainId;
    num: string;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'nails',
      num: '01',
      title: beautyCopy.studioDomains.nails,
      subtitle: `${t.tools.basic_studio.title} · ${t.tools.mani_pedi.title}`,
      icon: Palette,
    },
    {
      id: 'jewelry',
      num: '02',
      title: beautyCopy.studioDomains.jewelry,
      subtitle: `${beautyCopy.jewelry.zones.hand_wrist} · ${beautyCopy.jewelry.zones.neck} · ${beautyCopy.jewelry.zones.ear}`,
      icon: Gem,
    },
    {
      id: 'hair',
      num: '03',
      title: beautyCopy.studioDomains.hair,
      subtitle: `${beautyCopy.hair.modes.full} · ${beautyCopy.hair.modes.balayage} · ${beautyCopy.hair.modes.root_touchup}`,
      icon: Scissors,
    },
    {
      id: 'lips',
      num: '04',
      title: beautyCopy.studioDomains.lips,
      subtitle: `${beautyCopy.lips.finishes.matte} · ${beautyCopy.lips.finishes.gloss} · ${beautyCopy.lips.matchWithNailsBtn}`,
      icon: Smile,
    },
    {
      id: 'eyes',
      num: '05',
      title: beautyCopy.studioDomains.eyes,
      subtitle: `${beautyCopy.eyes.tabLenses} · ${beautyCopy.eyes.tabSunglasses}`,
      icon: Eye,
    },
  ];

  return (
    <div className="w-full">
      {/* 1. Editorial Split Hero */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-10 lg:pt-14 pb-10 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Copy & Action Column */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-1">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-[0.06em] text-[#6B5E5B]">
                {copy.heroKicker}
              </p>

              <h1 className="font-display text-[clamp(2.2rem,3.9vw,3.65rem)] leading-[1.12] tracking-[-0.015em] text-[#1E1818] [text-wrap:balance]">
                {copy.heroTitle}
              </h1>

              <p className="text-[15px] sm:text-base leading-[1.68] text-[#5C504E] max-w-xl">
                {copy.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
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
                  onClick={() => onEnterStudio('tech_card')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-white px-5 py-3.5 text-sm font-medium text-[#1E1818] hover:border-[#8C3B4D] transition-colors whitespace-nowrap min-h-[48px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B4D]/30"
                >
                  <span>{copy.heroSecondaryCta}</span>
                </button>
              </div>
            </div>

            {/* Interactive Quick-Try Shade Strip */}
            <div className="pt-6 border-t border-[#E5DDDB] space-y-3">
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

          {/* Right Editorial Visual Frame */}
          <div className="lg:col-span-6 min-h-[340px] sm:min-h-[430px]">
            <div className="relative w-full h-full min-h-[340px] sm:min-h-[430px] rounded-3xl overflow-hidden border border-[#E5DDDB] bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA]">
              <img
                src={heroNailImg}
                alt={copy.heroCardCaption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1818]/75 via-[#1E1818]/10 to-transparent pointer-events-none" />
              <div className="absolute bottom-5 inset-x-5 flex items-center justify-between gap-4 text-[#FAF8F7]">
                <div className="flex items-center gap-2.5 text-xs font-medium tracking-[0.01em]">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#7A1E32] border border-white/50 shrink-0" />
                  <span>{copy.heroCardCaption}</span>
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

        {/* Full-Width 4-Column KPI Strip */}
        <div className="mt-10 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 border-y border-[#E5DDDB] bg-white/70 divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDDB] rtl:lg:divide-x-reverse">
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

        {/* 5-Studio Beauty Harmony Suite + Core Privacy Principle */}
        <div className="mt-10 rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EFE8E6]">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{beautyCopy.privacyBadge}</span>
              </div>
              <p className="text-sm text-[#5C504E] max-w-2xl">{beautyCopy.privacySubnote}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenVault('planner')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] transition-colors whitespace-nowrap self-start lg:self-auto min-h-[42px]"
            >
              <BookmarkCheck className="w-4 h-4 text-[#8C3B4D]" />
              <span>{beautyCopy.navVault}</span>
              <ArrowIcon className="w-3.5 h-3.5 text-[#8C3B4D]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {studioSuiteCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectDomain(card.id)}
                  className="group text-start rounded-2xl border border-[#E5DDDB] bg-[#FAF8F7]/65 hover:bg-white hover:border-[#8C3B4D] p-4 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-mono-num text-[11px] font-semibold text-[#8C3B4D]">{card.num}.</span>
                    <Icon className="w-4 h-4 text-[#8C3B4D] transition-transform duration-150 group-hover:scale-110" />
                  </div>
                  <div className="space-y-1">
                    <div className="font-display text-lg text-[#1E1818]">{card.title}</div>
                    <p className="text-[11px] leading-relaxed text-[#6B5E5B] line-clamp-2">{card.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Asymmetric Bento Capabilities Grid */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-8">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] text-[#1E1818] [text-wrap:balance]">
            {copy.capabilitiesHeading}
          </h2>
          <p className="text-[15px] leading-[1.65] text-[#5C504E]">
            {copy.capabilitiesLead}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 01 (Wide 7 cols) */}
          <article className="lg:col-span-7 rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
            <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
              <img
                src={shadePaletteImg}
                alt={copy.capabilities[0].title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[0].num}</div>
                <h3 className="font-display text-2xl text-[#1E1818] [text-wrap:balance]">
                  {copy.capabilities[0].title}
                </h3>
                <p className="text-sm leading-[1.68] text-[#5C504E]">{copy.capabilities[0].desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onEnterStudio(copy.capabilities[0].toolId)}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] pt-1 self-start whitespace-nowrap"
              >
                <span>{copy.capabilities[0].actionLabel}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>

          {/* Card 02 (Narrow 5 cols — Live Bare-Hand Capture Photo & Step-by-Step Usage Guide) */}
          <article className="lg:col-span-5 rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
              <img
                src={photoCaptureImg}
                alt={copy.capabilities[1].title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-xs font-mono-num text-[#8C3B4D]">{copy.capabilities[1].num}</div>
                <h3 className="font-display text-2xl text-[#1E1818] [text-wrap:balance]">
                  {copy.capabilities[1].title}
                </h3>
                <p className="text-sm leading-[1.68] text-[#5C504E]">{copy.capabilities[1].desc}</p>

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
                <span>{copy.capabilities[1].actionLabel}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>

          {/* Card 03 (5 cols) */}
          <article className="lg:col-span-5 rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
              <img
                src={pediSpaImg}
                alt={copy.capabilities[2].title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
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
                onClick={() => onEnterStudio(copy.capabilities[2].toolId)}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] pt-1 self-start whitespace-nowrap"
              >
                <span>{copy.capabilities[2].actionLabel}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>

          {/* Card 04 (7 cols) */}
          <article className="lg:col-span-7 rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden flex flex-col">
            <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#F1EBEA] to-[#E6DDDA] overflow-hidden shrink-0">
              <img
                src={salonAtelierImg}
                alt={copy.capabilities[3].title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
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
              <button
                type="button"
                onClick={() => onEnterStudio(copy.capabilities[3].toolId)}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D] hover:text-[#6D2A39] pt-1 self-start whitespace-nowrap"
              >
                <span>{copy.capabilities[3].actionLabel}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 3. Three-Step Workflow & Attributable Salon Proof */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Workflow List */}
          <div className="lg:col-span-6 space-y-6">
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

          {/* Attributable Proof */}
          <div className="lg:col-span-6 space-y-5">
            {copy.testimonials.map((item) => (
              <blockquote
                key={item.author}
                className="rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-7 space-y-4"
              >
                <p className="text-[15px] leading-[1.7] text-[#1E1818]">“{item.quote}”</p>
                <footer className="text-xs text-[#6B5E5B]">
                  <span className="font-semibold text-[#1E1818]">{item.author}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.role}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Focused Conversion Band */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pb-14 lg:pb-20">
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
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-white tracking-[0.01em]">{copy.ctaFreeTitle}</h3>
                  <span className="font-mono-num text-sm text-[#DDD3D0]">{t.freePlan}</span>
                </div>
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
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-white tracking-[0.01em] inline-flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#E3C58E]" />
                    <span>{copy.ctaProTitle}</span>
                  </h3>
                  <span className="font-mono-num text-base font-semibold text-[#E3C58E] tabular-nums">
                    {priceFormatted}
                  </span>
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
                {isPro ? t.proActive : `${copy.ctaUpgradeBtn} · ${priceFormatted}`}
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

          <div className="flex flex-wrap items-center gap-6 font-medium text-[#1E1818]">
            <button type="button" onClick={() => onEnterStudio('basic_studio')} className="hover:text-[#8C3B4D] whitespace-nowrap">
              {t.navStudio}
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

          <div className="text-[11px]">{copy.footerCopyright}</div>
        </div>
      </footer>
    </div>
  );
};
