import { CurrencyCode, LanguageCode } from '../types/studio';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  proPriceFormatted: string;
  proNumeric: number;
  usdMultiplier: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    proPriceFormatted: '$4.99',
    proNumeric: 4.99,
    usdMultiplier: 1,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    proPriceFormatted: '€4.59',
    proNumeric: 4.59,
    usdMultiplier: 0.92,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    proPriceFormatted: '£3.99',
    proNumeric: 3.99,
    usdMultiplier: 0.79,
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    proPriceFormatted: 'CA$4.99',
    proNumeric: 4.99,
    usdMultiplier: 1,
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    proPriceFormatted: 'A$4.99',
    proNumeric: 4.99,
    usdMultiplier: 1,
  },
  MAD: {
    code: 'MAD',
    symbol: 'MAD',
    proPriceFormatted: '50 MAD',
    proNumeric: 50,
    usdMultiplier: 10,
  },
  SAR: {
    code: 'SAR',
    symbol: 'SAR',
    proPriceFormatted: '19 SAR',
    proNumeric: 19,
    usdMultiplier: 3.75,
  },
};

export function formatCurrencyAmount(usdAmount: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  const converted = usdAmount * cfg.usdMultiplier;

  if (currency === 'MAD' || currency === 'SAR') {
    const rounded = Math.round(converted / 5) * 5 || Math.round(converted);
    return `${rounded} ${cfg.symbol}`;
  }

  return `${cfg.symbol}${converted.toFixed(0)}`;
}

export function formatCurrencyRange(minUsd: number, maxUsd: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  const minVal = minUsd * cfg.usdMultiplier;
  const maxVal = maxUsd * cfg.usdMultiplier;

  if (currency === 'MAD' || currency === 'SAR') {
    const rMin = Math.round(minVal / 5) * 5;
    const rMax = Math.round(maxVal / 5) * 5;
    return `${rMin}–${rMax} ${cfg.symbol}`;
  }

  return `${cfg.symbol}${Math.round(minVal)}–${cfg.symbol}${Math.round(maxVal)}`;
}

export function detectLocaleDefaults(): { language: LanguageCode; currency: CurrencyCode } {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang')?.toLowerCase();
    const paramCurr = params.get('currency')?.toUpperCase() as CurrencyCode | undefined;

    if (paramLang && ['en', 'fr', 'es', 'de', 'it', 'ar'].includes(paramLang)) {
      const lang = paramLang as LanguageCode;
      const defaultCurr: CurrencyCode =
        paramCurr && CURRENCIES[paramCurr]
          ? paramCurr
          : lang === 'fr' || lang === 'es' || lang === 'de' || lang === 'it'
            ? 'EUR'
            : 'USD';
      return { language: lang, currency: defaultCurr };
    }
  }

  if (typeof navigator === 'undefined') {
    return { language: 'en', currency: 'USD' };
  }

  const locale = (navigator.language || 'en-US').toLowerCase();
  let language: LanguageCode = 'en';
  if (locale.startsWith('fr')) language = 'fr';
  else if (locale.startsWith('es')) language = 'es';
  else if (locale.startsWith('de')) language = 'de';
  else if (locale.startsWith('it')) language = 'it';
  else if (locale.startsWith('ar')) language = 'ar';

  let currency: CurrencyCode = 'USD';
  if (locale === 'en-ca' || locale === 'fr-ca' || locale.includes('-ca')) currency = 'CAD';
  else if (locale === 'en-au' || locale.includes('-au')) currency = 'AUD';
  else if (locale.includes('-gb') || locale === 'en-gb') currency = 'GBP';
  else if (locale.includes('-ma') || locale === 'ar-ma') currency = 'MAD';
  else if (locale.includes('-sa') || locale === 'ar-sa') currency = 'SAR';
  else if (
    locale.includes('-fr') ||
    locale.includes('-es') ||
    locale.includes('-de') ||
    locale.includes('-it') ||
    locale.includes('-at') ||
    locale.includes('-be') ||
    locale.includes('-nl') ||
    locale.startsWith('fr') ||
    locale.startsWith('es') ||
    locale.startsWith('de') ||
    locale.startsWith('it')
  ) {
    currency = 'EUR';
  }

  return { language, currency };
}
