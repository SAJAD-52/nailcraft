import { BeautyTryOnDomainId, StudioDomainId, StudioToolId } from '../types/studio';

export interface StudioSpotlightItem {
  id: BeautyTryOnDomainId;
  num: string;
  privacyZone: string;
  title: string;
  desc: string;
  highlights: [string, string, string];
  actionLabel: string;
}

export interface VaultPillarItem {
  num: string;
  tab: 'lookbook' | 'beautyId' | 'planner';
  title: string;
  detail: string;
  actionLabel: string;
}

export interface LandingCopy {
  navHome: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroQuickTryLabel: string;
  heroCardCaption: string;
  heroHarmonyTag: string;
  kpis: Array<{ value: string; label: string; detail: string }>;
  studiosHeading: string;
  studiosLead: string;
  studioSpotlights: Record<BeautyTryOnDomainId, StudioSpotlightItem>;
  capabilitiesHeading: string;
  capabilitiesLead: string;
  capabilities: Array<{
    num: string;
    title: string;
    desc: string;
    actionLabel: string;
    domain?: StudioDomainId;
    toolId?: StudioToolId;
  }>;
  photoHowToTitle: string;
  photoHowToSteps: Array<{ num: string; title: string; detail: string }>;
  ritualBand: {
    eyebrow: string;
    heading: string;
    lead: string;
    perfumeTitle: string;
    perfumeDesc: string;
    perfumeHighlights: [string, string];
    perfumeCta: string;
    booksTitle: string;
    booksDesc: string;
    booksHighlights: [string, string];
    booksCta: string;
  };
  vaultEyebrow: string;
  vaultHeading: string;
  vaultLead: string;
  vaultPillars: VaultPillarItem[];
  workflowHeading: string;
  steps: Array<{ num: string; title: string; body: string }>;
  ctaBandEyebrow: string;
  ctaBandTitle: string;
  ctaBandSubtitle: string;
  ctaFreeTitle: string;
  ctaFreeItems: string[];
  ctaProTitle: string;
  ctaProItems: string[];
  ctaEnterStudioBtn: string;
  ctaUpgradeBtn: string;
  footerTagline: string;
  footerCopyright: string;
}
