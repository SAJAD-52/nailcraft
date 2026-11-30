import { LanguageCode } from '../types/studio';
import type { BeautyCopy } from './beautyTranslations';
import type { LandingCopy } from './landingTranslations';
import type { RitualCopy } from './ritualTranslations';
import type { TranslationDict } from './translations';

export interface LocaleBundle {
  ui: TranslationDict;
  landing: LandingCopy;
  beauty: BeautyCopy;
  ritual: RitualCopy;
}

const localeCache = new Map<LanguageCode, LocaleBundle>();

export async function loadLocaleBundle(lang: LanguageCode): Promise<LocaleBundle> {
  const cached = localeCache.get(lang);
  if (cached) return cached;

  let mod: { default: LocaleBundle };
  switch (lang) {
    case 'fr':
      mod = await import('./locales/fr');
      break;
    case 'es':
      mod = await import('./locales/es');
      break;
    case 'de':
      mod = await import('./locales/de');
      break;
    case 'it':
      mod = await import('./locales/it');
      break;
    case 'ar':
      mod = await import('./locales/ar');
      break;
    case 'en':
    default:
      mod = await import('./locales/en');
      break;
  }

  localeCache.set(lang, mod.default);
  return mod.default;
}
