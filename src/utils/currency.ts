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
  if (typeof navigator === 'undefined') {
    return { language: 'en', currency: 'USD' };
  }

  const locale = (navigator.language || 'en-US').toLowerCase();
  let language: LanguageCode = 'en';
  if (locale.startsWith('fr')) language = 'fr';
  else if (locale.startsWith('es')) language = 'es';
  else if (locale.startsWith('ar')) language = 'ar';

  let currency: CurrencyCode = 'USD';
  if (locale.includes('-gb') || locale === 'en-gb') currency = 'GBP';
  else if (locale.includes('-ma') || locale === 'ar-ma') currency = 'MAD';
  else if (locale.includes('-sa') || locale === 'ar-sa') currency = 'SAR';
  else if (
    locale.includes('-fr') ||
    locale.includes('-es') ||
    locale.includes('-de') ||
    locale.includes('-it') ||
    locale.startsWith('fr') ||
    locale.startsWith('es')
  ) {
    currency = 'EUR';
  }

  return { language, currency };
}
