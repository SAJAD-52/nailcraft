import { ProFeatureKey } from '../types/studio';

export const FREE_USES_PER_PRO_FEATURE = 1;
let runtimeFreeTrialLimit = FREE_USES_PER_PRO_FEATURE;

export function setRuntimeFreeTrialLimit(limit: number): void {
  if (typeof limit === 'number' && Number.isFinite(limit)) {
    runtimeFreeTrialLimit = Math.max(0, Math.min(5, Math.floor(limit)));
  }
}

export function getRuntimeFreeTrialLimit(): number {
  return runtimeFreeTrialLimit;
}

export const PRO_FEATURE_KEYS: ProFeatureKey[] = [
  'finish_mixer',
  'brand_shades',
  'moodboards',
  'tech_card',
  'mani_pedi',
  'press_on_sizer',
  'price_estimator',
  'wardrobe_countdown',
];

// Tech Card live preview is visible to create desire, while HD PNG/Copy export requires Pro immediately
export function getFeatureLimit(feature: ProFeatureKey): number {
  if (feature === 'tech_card') return 0;
  return runtimeFreeTrialLimit;
}

export type FeatureUsageMap = Record<ProFeatureKey, number>;

const STORAGE_KEY = 'nailcraft_feature_usage_v1';

export function createInitialUsageMap(): FeatureUsageMap {
  return {
    finish_mixer: 0,
    brand_shades: 0,
    moodboards: 0,
    tech_card: 0,
    mani_pedi: 0,
    press_on_sizer: 0,
    price_estimator: 0,
    wardrobe_countdown: 0,
  };
}

export class UsageTracker {
  static loadLocal(): FeatureUsageMap {
    const base = createInitialUsageMap();
    if (typeof window === 'undefined') return base;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw) as Partial<FeatureUsageMap>;
      for (const key of PRO_FEATURE_KEYS) {
        const val = parsed[key];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
          base[key] = Math.floor(val);
        }
      }
      return base;
    } catch {
      return base;
    }
  }

  static saveLocal(usage: FeatureUsageMap): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
    } catch {
      // Ignore storage quota errors
    }
  }

  static getUsedCount(usage: FeatureUsageMap, feature: ProFeatureKey): number {
    return usage[feature] ?? 0;
  }

  static getRemainingUses(usage: FeatureUsageMap, feature: ProFeatureKey, isPro: boolean): number {
    if (isPro) return Infinity;
    return Math.max(0, getFeatureLimit(feature) - this.getUsedCount(usage, feature));
  }

  static canUseFeature(usage: FeatureUsageMap, feature: ProFeatureKey, isPro: boolean): boolean {
    if (isPro) return true;
    return this.getRemainingUses(usage, feature, false) > 0;
  }

  static consumeUse(
    usage: FeatureUsageMap,
    feature: ProFeatureKey,
    isPro: boolean
  ): { allowed: boolean; nextUsage: FeatureUsageMap; remaining: number } {
    if (isPro) {
      return { allowed: true, nextUsage: usage, remaining: Infinity };
    }
    const limit = getFeatureLimit(feature);
    const used = this.getUsedCount(usage, feature);
    if (used >= limit) {
      return { allowed: false, nextUsage: usage, remaining: 0 };
    }
    const nextUsage: FeatureUsageMap = {
      ...usage,
      [feature]: used + 1,
    };
    this.saveLocal(nextUsage);
    return {
      allowed: true,
      nextUsage,
      remaining: Math.max(0, limit - nextUsage[feature]),
    };
  }
}
