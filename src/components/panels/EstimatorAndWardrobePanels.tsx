import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Receipt, Trash2 } from 'lucide-react';
import { TranslationDict } from '../../i18n/translations';
import { getRuntimeFreeTrialLimit } from '../../services/usageTracker';
import { CurrencyCode, NailEventItem, NailLength, SavedDesign, StudioState } from '../../types/studio';
import { formatCurrencyRange } from '../../utils/currency';
import { triggerTactile } from '../../utils/haptics';

interface EstimatorPanelProps {
  state: StudioState;
  currency: CurrencyCode;
  remainingUses: number;
  isPro: boolean;
  onConsumeEstimate: () => boolean;
  t: TranslationDict;
}

type TechniqueKey = 'gel_polish' | 'biab' | 'gel_x' | 'acrylic' | 'dip_powder';
type AddonKey = 'chrome' | 'french' | 'removal' | 'nail_art' | 'repair';

const TECHNIQUE_BASE: Record<TechniqueKey, { minUsd: number; maxUsd: number; minutes: number }> = {
  gel_polish: { minUsd: 40, maxUsd: 55, minutes: 45 },
  biab: { minUsd: 55, maxUsd: 75, minutes: 65 },
  gel_x: { minUsd: 75, maxUsd: 95, minutes: 85 },
  acrylic: { minUsd: 65, maxUsd: 90, minutes: 90 },
  dip_powder: { minUsd: 50, maxUsd: 65, minutes: 60 },
};

const LENGTH_MODIFIER: Record<NailLength, { usd: number; minutes: number }> = {
  short: { usd: 0, minutes: 0 },
  medium: { usd: 5, minutes: 5 },
  long: { usd: 15, minutes: 15 },
  xl: { usd: 25, minutes: 25 },
};

const ADDON_COSTS: Record<AddonKey, { usd: number; minutes: number }> = {
  chrome: { usd: 15, minutes: 15 },
  french: { usd: 15, minutes: 20 },
  removal: { usd: 15, minutes: 20 },
  nail_art: { usd: 20, minutes: 25 },
  repair: { usd: 8, minutes: 10 },
};

export const EstimatorPanel: React.FC<EstimatorPanelProps> = ({
  state,
  currency,
  remainingUses,
  isPro,
  onConsumeEstimate,
  t,
}) => {
  const [technique, setTechnique] = useState<TechniqueKey>('biab');
  const [addons, setAddons] = useState<Record<AddonKey, boolean>>({
    chrome: state.nails.index.finish === 'chrome',
    french: state.nails.index.frenchStyle !== 'none',
    removal: false,
    nail_art: false,
    repair: false,
  });
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const base = TECHNIQUE_BASE[technique];
    const len = LENGTH_MODIFIER[state.length];
    let extraUsd = len.usd;
    let extraMins = len.minutes;

    (Object.keys(addons) as AddonKey[]).forEach((k) => {
      if (addons[k]) {
        extraUsd += ADDON_COSTS[k].usd;
        extraMins += ADDON_COSTS[k].minutes;
      }
    });

    return {
      minUsd: base.minUsd + extraUsd,
      maxUsd: base.maxUsd + extraUsd,
      totalMinutes: base.minutes + extraMins,
    };
  }, [technique, addons, state.length]);

  const toggleAddon = (key: AddonKey) => {
    triggerTactile(6);
    setAddons((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.price_estimator.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : `${remainingUses}/${getRuntimeFreeTrialLimit()} ${t.freeUsesLeft}`}
        </span>
      </div>

      {/* Technique */}
      <div>
        <label className="block text-xs font-semibold text-[#1E1818] mb-2">{t.estimator.technique}</label>
        <div className="space-y-1.5">
          {(Object.keys(TECHNIQUE_BASE) as TechniqueKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                triggerTactile(6);
                setTechnique(key);
              }}
              className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors min-h-[44px] ${
                technique === key
                  ? 'border-[#8C3B4D] bg-[#8C3B4D]/5 text-[#8C3B4D]'
                  : 'border-[#E8E2E0] bg-white text-[#1E1818]'
              }`}
            >
              <span>{t.estimator.techniques[key]}</span>
              <span className="font-mono-num text-[#6B5E5B]">{TECHNIQUE_BASE[key].minutes} {t.estimator.minutesUnit}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Add-ons */}
      <div>
        <label className="block text-xs font-semibold text-[#1E1818] mb-2">{t.estimator.addOns}</label>
        <div className="grid grid-cols-1 gap-1.5">
          {(Object.keys(ADDON_COSTS) as AddonKey[]).map((key) => (
            <label
              key={key}
              className="flex items-center justify-between rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3.5 py-2.5 text-xs cursor-pointer min-h-[44px]"
            >
              <span className="flex items-center gap-2.5 text-[#1E1818]">
                <input
                  type="checkbox"
                  checked={addons[key]}
                  onChange={() => toggleAddon(key)}
                  className="accent-[#8C3B4D] w-4 h-4 rounded"
                />
                <span>{t.estimator.addonsList[key]}</span>
              </span>
              <span className="font-mono-num text-[#6B5E5B]">+{ADDON_COSTS[key].minutes} {t.estimator.minutesUnit}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          if (!onConsumeEstimate()) return;
          triggerTactile(10);
          setCalculated(true);
        }}
        className="w-full rounded-xl bg-[#8C3B4D] py-3 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[44px]"
      >
        {t.estimator.calculateBtn}
      </button>

      {calculated && (
        <div className="rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] p-4 grid grid-cols-2 gap-4">
          <div>
            <div className="text-[11px] text-[#6B5E5B]">{t.estimator.estimatedTotal}</div>
            <div className="mt-1 font-mono-num text-xl font-semibold text-[#1E1818]">
              {formatCurrencyRange(result.minUsd, result.maxUsd, currency)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#6B5E5B]">{t.estimator.estimatedDuration}</div>
            <div className="mt-1 font-mono-num text-xl font-semibold text-[#8C3B4D] flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{result.totalMinutes} {t.estimator.minutesUnit}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface WardrobeCountdownPanelProps {
  savedDesigns: SavedDesign[];
  events: NailEventItem[];
  remainingUses: number;
  isPro: boolean;
  onSaveDesign: (title: string, occasion: string) => void;
  onLoadDesign: (design: SavedDesign) => void;
  onDeleteDesign: (id: string) => void;
  onAddEvent: (title: string, eventDate: string) => void;
  onDeleteEvent: (id: string) => void;
  onOpenTechCard?: (sourceId: string) => void;
  t: TranslationDict;
}

export const WardrobeCountdownPanel: React.FC<WardrobeCountdownPanelProps> = ({
  savedDesigns,
  events,
  remainingUses,
  isPro,
  onSaveDesign,
  onLoadDesign,
  onDeleteDesign,
  onAddEvent,
  onDeleteEvent,
  onOpenTechCard,
  t,
}) => {
  const [designTitle, setDesignTitle] = useState('');
  const [occasion, setOccasion] = useState('Wedding');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });

  const [savingDesign, setSavingDesign] = useState(false);
  const [savingEvent, setSavingEvent] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingDesign) return;
    const clean = designTitle.trim() || `${t.wardrobe.savedLooks} #${savedDesigns.length + 1}`;
    triggerTactile(10);
    setSavingDesign(true);
    try {
      await onSaveDesign(clean, occasion);
      setDesignTitle('');
    } finally {
      setSavingDesign(false);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingEvent || !eventDate) return;
    const cleanTitle = eventTitle.trim() || `${t.wardrobe.eventCountdown} · ${eventDate}`;
    triggerTactile(10);
    setSavingEvent(true);
    try {
      await onAddEvent(cleanTitle, eventDate);
      setEventTitle('');
    } finally {
      setSavingEvent(false);
    }
  };

  const computeCountdown = (dateStr: string) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const ev = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(ev.getTime())) {
      return { daysLeft: 0, salonDateStr: dateStr };
    }
    const diff = Math.ceil((ev.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const salonDate = new Date(ev);
    salonDate.setDate(salonDate.getDate() - 2);
    return {
      daysLeft: Math.max(0, diff),
      salonDateStr: salonDate.toISOString().slice(0, 10),
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.wardrobe_countdown.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : `${remainingUses}/${getRuntimeFreeTrialLimit()} ${t.freeUsesLeft}`}
        </span>
      </div>

      {/* Save Current Design */}
      <form onSubmit={handleSave} className="rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] p-4 space-y-3">
        <h4 className="text-xs font-semibold text-[#1E1818]">{t.wardrobe.saveDesignTitle}</h4>
        <input
          type="text"
          value={designTitle}
          onChange={(e) => setDesignTitle(e.target.value)}
          placeholder={t.wardrobe.designNamePlaceholder}
          className="w-full rounded-xl border border-[#E8E2E0] bg-white px-3 py-2.5 text-xs text-[#1E1818] min-h-[42px]"
        />
        <div className="flex gap-2">
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="rounded-xl border border-[#E8E2E0] bg-white px-3 py-2 text-xs text-[#1E1818] min-h-[42px]"
          >
            <option value="Wedding">Wedding</option>
            <option value="Summer">Summer</option>
            <option value="Fall">Fall</option>
            <option value="Office">Office</option>
            <option value="Holiday">Holiday</option>
          </select>
          <button
            type="submit"
            disabled={savingDesign}
            className="flex-1 rounded-xl bg-[#8C3B4D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[42px] disabled:opacity-60"
          >
            {t.wardrobe.saveToWardrobe}
          </button>
        </div>
      </form>

      {/* Saved Designs List */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-semibold text-[#1E1818]">{t.wardrobe.savedLooks}</h4>
        {savedDesigns.length === 0 ? (
          <p className="text-xs text-[#6B5E5B] py-3">{t.wardrobe.emptyWardrobe}</p>
        ) : (
          <div className="space-y-2 max-h-[200px] overflow-y-auto studio-scroll">
            {savedDesigns.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E2E0] bg-white p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-8 h-8 rounded-lg border border-black/10 shrink-0"
                    style={{ backgroundColor: d.state.nails.index.color }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1E1818] truncate">{d.title}</div>
                    <div className="text-[11px] text-[#6B5E5B]">
                      {d.occasion} · {t.shapes[d.state.shape]}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      triggerTactile(8);
                      onLoadDesign(d);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#FAF8F7] border border-[#E8E2E0] text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] min-h-[36px]"
                  >
                    {t.wardrobe.loadLook}
                  </button>
                  {onOpenTechCard && (
                    <button
                      type="button"
                      title={t.techCard.generateCardForThis}
                      aria-label={t.techCard.generateCardForThis}
                      onClick={() => {
                        triggerTactile(8);
                        onOpenTechCard(`saved:${d.id}`);
                      }}
                      className="p-2 rounded-lg text-[#8C3B4D] hover:bg-[#8C3B4D]/10 min-h-[36px] min-w-[36px] flex items-center justify-center"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Delete"
                    onClick={() => onDeleteDesign(d.id)}
                    className="p-2 text-[#6B5E5B] hover:text-[#8C3B4D] min-h-[36px] min-w-[36px] flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Event Countdown */}
      <div className="pt-4 border-t border-[#E8E2E0] space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#8C3B4D]" />
          <h4 className="text-xs font-semibold text-[#1E1818]">{t.wardrobe.eventCountdown}</h4>
        </div>

        <form onSubmit={handleAddEvent} className="space-y-2">
          <input
            type="text"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder={t.wardrobe.eventTitlePlaceholder}
            className="w-full rounded-xl border border-[#E8E2E0] bg-white px-3 py-2 text-xs text-[#1E1818] min-h-[40px]"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="rounded-xl border border-[#E8E2E0] bg-white px-3 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
            />
            <button
              type="submit"
              disabled={savingEvent}
              className="flex-1 rounded-xl border border-[#8C3B4D] text-[#8C3B4D] font-semibold text-xs hover:bg-[#8C3B4D] hover:text-white transition-colors min-h-[40px] disabled:opacity-60"
            >
              {t.wardrobe.addEvent}
            </button>
          </div>
        </form>

        {events.length === 0 ? (
          <p className="text-xs text-[#6B5E5B]">{t.wardrobe.emptyEvents}</p>
        ) : (
          <div className="space-y-2">
            {events.map((ev) => {
              const info = computeCountdown(ev.eventDate);
              return (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E8E2E0] bg-white px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1E1818] truncate">{ev.title}</div>
                    <div className="text-[11px] text-[#6B5E5B] font-mono-num">
                      {t.wardrobe.bookSalonBy}: {info.salonDateStr}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-num text-xs font-semibold text-[#8C3B4D]">
                      {info.daysLeft} {t.wardrobe.daysUntil}
                    </span>
                    <button
                      type="button"
                      aria-label="Remove event"
                      onClick={() => onDeleteEvent(ev.id)}
                      className="p-1.5 text-[#6B5E5B] hover:text-[#8C3B4D]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
