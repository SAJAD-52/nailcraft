import React, { useMemo, useState } from 'react';
import { Check, Receipt, Search } from 'lucide-react';
import { BRAND_SHADES } from '../../data/catalog';
import { TranslationDict } from '../../i18n/translations';
import { getRuntimeFreeTrialLimit } from '../../services/usageTracker';
import { BrandShade, FinishType, FrenchStyle, NailDesign } from '../../types/studio';
import { triggerTactile } from '../../utils/haptics';

interface FinishMixerPanelProps {
  activeDesign: NailDesign;
  remainingUses: number;
  isPro: boolean;
  onApplyFinishMix: (patch: Partial<NailDesign>) => void;
  onOpenTechCard?: () => void;
  t: TranslationDict;
}

export const FinishMixerPanel: React.FC<FinishMixerPanelProps> = ({
  activeDesign,
  remainingUses,
  isPro,
  onApplyFinishMix,
  onOpenTechCard,
  t,
}) => {
  const [draft, setDraft] = useState<NailDesign>(activeDesign);

  React.useEffect(() => {
    setDraft(activeDesign);
  }, [activeDesign]);

  const finishes: FinishType[] = ['glossy', 'matte', 'chrome', 'glitter'];
  const frenchStyles: FrenchStyle[] = ['none', 'classic', 'micro', 'deep_v', 'double'];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.finish_mixer.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : `${remainingUses}/${getRuntimeFreeTrialLimit()} ${t.freeUsesLeft}`}
        </span>
      </div>

      {/* Surface Finish */}
      <div>
        <label className="block text-xs font-semibold text-[#1E1818] mb-2">{t.finishMixer.finishLayer}</label>
        <div className="grid grid-cols-2 gap-2">
          {finishes.map((fin) => (
            <button
              key={fin}
              type="button"
              onClick={() => {
                triggerTactile(6);
                setDraft((d) => ({ ...d, finish: fin }));
              }}
              className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-colors min-h-[44px] ${
                draft.finish === fin
                  ? 'bg-[#8C3B4D] text-white'
                  : 'bg-[#FAF8F7] text-[#1E1818] border border-[#E8E2E0] hover:border-[#8C3B4D]/40'
              }`}
            >
              {t.finishes[fin]}
            </button>
          ))}
        </div>
      </div>

      {draft.finish === 'chrome' && (
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-medium text-[#1E1818]">{t.finishMixer.chromeSheen}</span>
            <span className="font-mono-num text-[#6B5E5B]">{draft.chromeIntensity}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={draft.chromeIntensity}
            onChange={(e) => setDraft((d) => ({ ...d, chromeIntensity: Number(e.target.value) }))}
            className="studio-range w-full"
          />
        </div>
      )}

      {draft.finish === 'glitter' && (
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-medium text-[#1E1818]">{t.finishMixer.glitterDensity}</span>
            <span className="font-mono-num text-[#6B5E5B]">{draft.glitterDensity}%</span>
          </div>
          <input
            type="range"
            min={15}
            max={100}
            value={draft.glitterDensity}
            onChange={(e) => setDraft((d) => ({ ...d, glitterDensity: Number(e.target.value) }))}
            className="studio-range w-full"
          />
        </div>
      )}

      {/* French Tip */}
      <div className="pt-3 border-t border-[#E8E2E0] space-y-3">
        <label className="block text-xs font-semibold text-[#1E1818]">{t.finishMixer.frenchTip}</label>
        <div className="grid grid-cols-3 gap-1.5">
          {frenchStyles.map((style) => (
            <button
              key={style}
              type="button"
              onClick={() => {
                triggerTactile(6);
                setDraft((d) => ({ ...d, frenchStyle: style }));
              }}
              className={`px-2 py-2 rounded-xl text-[11px] font-medium transition-colors min-h-[40px] truncate ${
                draft.frenchStyle === style
                  ? 'bg-[#1E1818] text-white'
                  : 'bg-[#FAF8F7] text-[#6B5E5B] border border-[#E8E2E0]'
              }`}
            >
              {t.frenchStyles[style]}
            </button>
          ))}
        </div>

        {draft.frenchStyle !== 'none' && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <label className="flex items-center justify-between rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs">
              <span className="text-[#1E1818]">{t.finishMixer.tipColor}</span>
              <input
                type="color"
                value={draft.frenchColor}
                onChange={(e) => setDraft((d) => ({ ...d, frenchColor: e.target.value }))}
                className="w-6 h-6 rounded border border-[#E8E2E0] bg-transparent cursor-pointer"
              />
            </label>
            <div className="flex flex-col justify-center">
              <div className="flex justify-between text-[11px] text-[#6B5E5B] mb-1">
                <span>{t.finishMixer.tipWidth}</span>
                <span className="font-mono-num">{draft.frenchWidth}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={40}
                value={draft.frenchWidth}
                onChange={(e) => setDraft((d) => ({ ...d, frenchWidth: Number(e.target.value) }))}
                className="studio-range w-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Ombre Blend */}
      <div className="pt-3 border-t border-[#E8E2E0] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#1E1818]">{t.finishMixer.ombreBlend}</span>
          <button
            type="button"
            role="switch"
            aria-checked={draft.ombreEnabled}
            onClick={() => {
              triggerTactile(6);
              setDraft((d) => ({ ...d, ombreEnabled: !d.ombreEnabled }));
            }}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              draft.ombreEnabled ? 'bg-[#8C3B4D]' : 'bg-[#D8D0CE]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                draft.ombreEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {draft.ombreEnabled && (
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center justify-between rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2 text-xs">
              <span className="text-[#1E1818]">{t.finishMixer.ombreColor}</span>
              <input
                type="color"
                value={draft.ombreColor}
                onChange={(e) => setDraft((d) => ({ ...d, ombreColor: e.target.value }))}
                className="w-6 h-6 rounded border border-[#E8E2E0] bg-transparent cursor-pointer"
              />
            </label>
            <div className="flex flex-col justify-center">
              <div className="flex justify-between text-[11px] text-[#6B5E5B] mb-1">
                <span>{t.finishMixer.ombreRatio}</span>
                <span className="font-mono-num">{draft.ombreRatio}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={80}
                value={draft.ombreRatio}
                onChange={(e) => setDraft((d) => ({ ...d, ombreRatio: Number(e.target.value) }))}
                className="studio-range w-full"
              />
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          triggerTactile(10);
          onApplyFinishMix({
            finish: draft.finish,
            chromeIntensity: draft.chromeIntensity,
            glitterDensity: draft.glitterDensity,
            frenchStyle: draft.frenchStyle,
            frenchColor: draft.frenchColor,
            frenchWidth: draft.frenchWidth,
            ombreEnabled: draft.ombreEnabled,
            ombreColor: draft.ombreColor,
            ombreRatio: draft.ombreRatio,
          });
        }}
        className="w-full rounded-xl bg-[#8C3B4D] py-3 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[44px]"
      >
        {t.finishMixer.applyToCanvas}
      </button>

      {onOpenTechCard && (
        <button
          type="button"
          onClick={() => {
            triggerTactile(6);
            const hasDraftChanges =
              draft.finish !== activeDesign.finish ||
              draft.chromeIntensity !== activeDesign.chromeIntensity ||
              draft.glitterDensity !== activeDesign.glitterDensity ||
              draft.frenchStyle !== activeDesign.frenchStyle ||
              draft.frenchColor !== activeDesign.frenchColor ||
              draft.frenchWidth !== activeDesign.frenchWidth ||
              draft.ombreEnabled !== activeDesign.ombreEnabled ||
              draft.ombreColor !== activeDesign.ombreColor ||
              draft.ombreRatio !== activeDesign.ombreRatio;
            if (hasDraftChanges) {
              onApplyFinishMix({
                finish: draft.finish,
                chromeIntensity: draft.chromeIntensity,
                glitterDensity: draft.glitterDensity,
                frenchStyle: draft.frenchStyle,
                frenchColor: draft.frenchColor,
                frenchWidth: draft.frenchWidth,
                ombreEnabled: draft.ombreEnabled,
                ombreColor: draft.ombreColor,
                ombreRatio: draft.ombreRatio,
              });
            }
            onOpenTechCard();
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] py-2.5 px-3 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D]/50 transition-colors min-h-[42px]"
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>{t.techCard.generateCardForThis}</span>
        </button>
      )}
    </div>
  );
};

interface BrandShadesPanelProps {
  activeDesign: NailDesign;
  remainingUses: number;
  isPro: boolean;
  onApplyShade: (shade: BrandShade) => void;
  onOpenTechCard?: () => void;
  t: TranslationDict;
}

export const BrandShadesPanel: React.FC<BrandShadesPanelProps> = ({
  activeDesign,
  remainingUses,
  isPro,
  onApplyShade,
  onOpenTechCard,
  t,
}) => {
  const [brandFilter, setBrandFilter] = useState<'ALL' | 'OPI' | 'DND' | 'Gelish' | 'CND'>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BRAND_SHADES.filter((s) => {
      if (brandFilter !== 'ALL' && s.brand !== brandFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.brand.toLowerCase().includes(q) ||
        s.collection.toLowerCase().includes(q)
      );
    });
  }, [brandFilter, query]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.brand_shades.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : `${remainingUses}/${getRuntimeFreeTrialLimit()} ${t.freeUsesLeft}`}
        </span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B5E5B] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.brandShades.searchPlaceholder}
          className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] ps-9 pe-3 py-2.5 text-xs text-[#1E1818] placeholder:text-[#6B5E5B]/70 focus:outline-none focus:border-[#8C3B4D] min-h-[44px]"
        />
      </div>

      {/* Brand Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F7] border border-[#E8E2E0]">
        {(['ALL', 'OPI', 'DND', 'Gelish', 'CND'] as const).map((brand) => (
          <button
            key={brand}
            type="button"
            onClick={() => {
              triggerTactile(5);
              setBrandFilter(brand);
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
              brandFilter === brand ? 'bg-white text-[#1E1818] shadow-xs' : 'text-[#6B5E5B]'
            }`}
          >
            {brand === 'ALL' ? t.brandShades.allBrands : brand}
          </button>
        ))}
      </div>

      {/* Catalog List */}
      <div className="space-y-2 max-h-[340px] overflow-y-auto studio-scroll pe-1">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#6B5E5B]">{t.brandShades.noMatches}</p>
        ) : (
          filtered.map((shade) => {
            const isSelected = activeDesign.brandLabel === `${shade.brand} · ${shade.code} ${shade.name}`;
            return (
              <button
                key={shade.id}
                type="button"
                onClick={() => {
                  triggerTactile(8);
                  onApplyShade(shade);
                }}
                className={`w-full flex items-center justify-between gap-3 rounded-xl border p-2.5 text-start transition-colors min-h-[56px] ${
                  isSelected
                    ? 'border-[#8C3B4D] bg-[#8C3B4D]/5'
                    : 'border-[#E8E2E0] bg-white hover:border-[#8C3B4D]/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-lg border border-black/10 shrink-0"
                    style={{ backgroundColor: shade.hex }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1E1818] truncate">{shade.name}</div>
                    <div className="text-[11px] text-[#6B5E5B] font-mono-num truncate">
                      {shade.brand} · {shade.code} · {t.finishes[shade.finish]}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#8C3B4D] shrink-0">
                  {isSelected ? <Check className="w-4 h-4" /> : t.brandShades.applyShade}
                </span>
              </button>
            );
          })
        )}
      </div>

      {onOpenTechCard && (
        <button
          type="button"
          onClick={() => {
            triggerTactile(6);
            onOpenTechCard();
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] py-2.5 px-3 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D]/50 transition-colors min-h-[42px]"
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>{t.techCard.generateCardForThis}</span>
        </button>
      )}
    </div>
  );
};
