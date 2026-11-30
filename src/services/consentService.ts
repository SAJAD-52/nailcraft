export interface ConsentPreferences {
  analytics: boolean;
  marketing: boolean;
  doNotSell: boolean;
  updatedAt: string;
}

const CONSENT_STORAGE_KEY = 'nailcraft_consent_v1';

const EU_UK_CH_QUEBEC_TIMEZONES = new Set([
  // UK & Ireland
  'Europe/London',
  'Europe/Belfast',
  'Europe/Guernsey',
  'Europe/Isle_of_Man',
  'Europe/Jersey',
  'Europe/Dublin',
  'Europe/Gibraltar',
  // Switzerland & Liechtenstein
  'Europe/Zurich',
  'Europe/Vaduz',
  // EU / EEA
  'Europe/Amsterdam',
  'Europe/Andorra',
  'Europe/Athens',
  'Europe/Berlin',
  'Europe/Bratislava',
  'Europe/Brussels',
  'Europe/Bucharest',
  'Europe/Budapest',
  'Europe/Busingen',
  'Europe/Copenhagen',
  'Europe/Helsinki',
  'Europe/Lisbon',
  'Europe/Ljubljana',
  'Europe/Luxembourg',
  'Europe/Madrid',
  'Europe/Malta',
  'Europe/Mariehamn',
  'Europe/Monaco',
  'Europe/Nicosia',
  'Europe/Oslo',
  'Europe/Paris',
  'Europe/Prague',
  'Europe/Riga',
  'Europe/Rome',
  'Europe/San_Marino',
  'Europe/Sofia',
  'Europe/Stockholm',
  'Europe/Tallinn',
  'Europe/Vatican',
  'Europe/Vienna',
  'Europe/Vilnius',
  'Europe/Warsaw',
  'Europe/Zagreb',
  'Atlantic/Azores',
  'Atlantic/Canary',
  'Atlantic/Faroe',
  'Atlantic/Madeira',
  'Atlantic/Reykjavik',
  'Arctic/Longyearbyen',
  // EU Overseas Departments
  'America/Cayenne',
  'America/Guadeloupe',
  'America/Marigot',
  'America/Martinique',
  'America/St_Barthelemy',
  'Indian/Mayotte',
  'Indian/Reunion',
  // Quebec
  'America/Montreal',
  'America/Quebec',
  'America/Blanc-Sablon',
]);

const EU_UK_CH_QUEBEC_LOCALE_COUNTRIES = new Set([
  'at', 'be', 'bg', 'hr', 'cy', 'cz', 'dk', 'ee', 'fi', 'fr', 'de', 'gr',
  'hu', 'ie', 'it', 'lv', 'lt', 'lu', 'mt', 'nl', 'pl', 'pt', 'ro', 'sk',
  'si', 'es', 'se', 'gb', 'uk', 'ch', 'no', 'is', 'li',
]);

const US_TIMEZONE_PREFIXES = [
  'America/New_York',
  'America/Detroit',
  'America/Kentucky/',
  'America/Indiana/',
  'America/Chicago',
  'America/Menominee',
  'America/North_Dakota/',
  'America/Denver',
  'America/Boise',
  'America/Phoenix',
  'America/Los_Angeles',
  'America/Anchorage',
  'America/Juneau',
  'America/Sitka',
  'America/Metlakatla',
  'America/Yakutat',
  'America/Nome',
  'America/Adak',
  'Pacific/Honolulu',
  'US/',
];

function getVisitorTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

function getVisitorLocale(): string {
  if (typeof navigator === 'undefined') return '';
  return (navigator.language || navigator.languages?.[0] || '').toLowerCase();
}

export function isUsVisitor(): boolean {
  const tz = getVisitorTimeZone();
  if (tz) {
    if (US_TIMEZONE_PREFIXES.some((prefix) => tz === prefix || tz.startsWith(prefix))) {
      return true;
    }
    if (tz.startsWith('Europe/') || tz.startsWith('Asia/') || tz.startsWith('Africa/') || tz.startsWith('Australia/')) {
      return false;
    }
  }
  const locale = getVisitorLocale();
  return locale.endsWith('-us') || locale === 'en-us';
}

/**
 * Shows the consent banner only where required (EU/EEA, UK, Switzerland, Quebec),
 * and defaults to true when region detection is uncertain.
 */
export function needsConsentBanner(): boolean {
  if (typeof window === 'undefined') return false;
  const tz = getVisitorTimeZone();
  const locale = getVisitorLocale();

  if (tz && EU_UK_CH_QUEBEC_TIMEZONES.has(tz)) {
    return true;
  }
  if (locale === 'fr-ca') {
    return true;
  }
  const countryMatch = locale.match(/[-_]([a-z]{2})$/);
  if (countryMatch && EU_UK_CH_QUEBEC_LOCALE_COUNTRIES.has(countryMatch[1])) {
    return true;
  }

  // If timezone is known and clearly outside EU/UK/CH/Quebec (e.g. US, Morocco, Saudi, Japan, Australia), hide auto-banner
  if (tz && tz !== 'UTC' && tz !== 'Etc/UTC' && tz !== 'Etc/GMT') {
    if (
      isUsVisitor() ||
      tz.startsWith('Asia/') ||
      tz.startsWith('Africa/') ||
      tz.startsWith('Australia/') ||
      tz.startsWith('Pacific/') ||
      tz.startsWith('America/')
    ) {
      return false;
    }
  }

  // Default to showing the banner when unsure
  return true;
}

export const ConsentService = {
  read(): ConsentPreferences | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
      if (typeof parsed.analytics !== 'boolean' || typeof parsed.marketing !== 'boolean') {
        return null;
      }
      return {
        analytics: parsed.analytics,
        marketing: parsed.doNotSell ? false : parsed.marketing,
        doNotSell: Boolean(parsed.doNotSell),
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    } catch {
      return null;
    }
  },

  save(prefs: Omit<ConsentPreferences, 'updatedAt'>): ConsentPreferences {
    const next: ConsentPreferences = {
      analytics: Boolean(prefs.analytics),
      marketing: prefs.doNotSell ? false : Boolean(prefs.marketing),
      doNotSell: Boolean(prefs.doNotSell),
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
    return next;
  },

  hasAnalyticsConsent(): boolean {
    const prefs = this.read();
    return Boolean(prefs?.analytics);
  },

  hasMarketingConsent(): boolean {
    const prefs = this.read();
    return Boolean(prefs?.marketing && !prefs?.doNotSell);
  },
};
