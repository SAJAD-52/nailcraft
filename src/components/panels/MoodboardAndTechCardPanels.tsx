import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, Copy, Download, Receipt } from 'lucide-react';
import { mmToPressOnSize, MOODBOARD_PRESETS } from '../../data/catalog';
import { TranslationDict } from '../../i18n/translations';
import {
  FingerId,
  MoodboardPreset,
  NailDesign,
  NailLength,
  NailShape,
  PressOnProfile,
  SavedDesign,
  StudioState,
  ToeId,
} from '../../types/studio';
import { triggerTactile } from '../../utils/haptics';

interface MoodboardPanelProps {
  remainingUses: number;
  isPro: boolean;
  onApplyPreset: (preset: MoodboardPreset) => void;
  onOpenTechCard?: (sourceId: string) => void;
  t: TranslationDict;
}

export const MoodboardPanel: React.FC<MoodboardPanelProps> = ({
  remainingUses,
  isPro,
  onApplyPreset,
  onOpenTechCard,
  t,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.moodboards.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : `${remainingUses}/2 ${t.freeUsesLeft}`}
        </span>
      </div>

      <div className="space-y-3">
        {MOODBOARD_PRESETS.map((preset) => {
          const copy = t.moodboards.items[preset.key];
          return (
            <div
              key={preset.id}
              className="rounded-2xl border border-[#E8E2E0] bg-white p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-lg font-semibold text-[#1E1818]">{copy.name}</h4>
                  <p className="text-[11px] text-[#6B5E5B] mt-0.5">
                    {t.shapes[preset.shape]} · {t.lengths[preset.length]} · {t.finishes[preset.primary.finish]}
                  </p>
                </div>
                <div className="flex -space-x-1.5 shrink-0">
                  {preset.paletteSwatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-6 h-6 rounded-full border-2 border-white shadow-xs"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs text-[#6B5E5B] leading-relaxed">{copy.notes}</p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerTactile(10);
                    onApplyPreset(preset);
                  }}
                  className="flex-1 rounded-xl border border-[#8C3B4D]/30 bg-[#8C3B4D]/5 py-2.5 px-3 text-xs font-semibold text-[#8C3B4D] hover:bg-[#8C3B4D] hover:text-white transition-colors min-h-[44px]"
                >
                  {t.moodboards.applyPreset}
                </button>
                {onOpenTechCard && (
                  <button
                    type="button"
                    title={t.techCard.generateCardForThis}
                    aria-label={t.techCard.generateCardForThis}
                    onClick={() => {
                      triggerTactile(8);
                      onOpenTechCard(`moodboard:${preset.id}`);
                    }}
                    className="inline-flex items-center justify-center rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2.5 text-[#8C3B4D] hover:border-[#8C3B4D] transition-colors min-h-[44px]"
                  >
                    <Receipt className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface TechCardPanelProps {
  state: StudioState;
  savedDesigns?: SavedDesign[];
  pressOnProfile?: PressOnProfile;
  selectedSourceId?: string;
  onChangeSourceId?: (sourceId: string) => void;
  remainingUses: number;
  isPro: boolean;
  onConsumeExport: () => boolean;
  t: TranslationDict;
}

interface ResolvedCardSpec {
  sourceLabel: string;
  brandName: string;
  shape: NailShape;
  length: NailLength;
  nails: Record<FingerId, NailDesign>;
  toes: Record<ToeId, NailDesign>;
  primaryFinger: FingerId;
  accentFinger: FingerId;
}

const FINGER_KEYS: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const TOE_KEYS: ToeId[] = ['big', 'second', 'middle', 'fourth', 'pinky'];

export const TechCardPanel: React.FC<TechCardPanelProps> = ({
  state,
  savedDesigns = [],
  pressOnProfile,
  selectedSourceId = 'live',
  onChangeSourceId,
  remainingUses,
  isPro,
  onConsumeExport,
  t,
}) => {
  const [internalSourceId, setInternalSourceId] = useState(selectedSourceId);
  const [scope, setScope] = useState<'hand' | 'foot' | 'both'>(() =>
    state.activeCanvas === 'split' ? 'both' : state.activeCanvas === 'foot' ? 'foot' : 'hand'
  );
  const [includePressOn, setIncludePressOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lastDate, setLastDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cycleDays, setCycleDays] = useState(21);

  useEffect(() => {
    setInternalSourceId(selectedSourceId);
  }, [selectedSourceId]);

  const activeSourceId = onChangeSourceId ? selectedSourceId : internalSourceId;
  const updateSourceId = (nextId: string) => {
    setInternalSourceId(nextId);
    onChangeSourceId?.(nextId);
  };

  const resolved: ResolvedCardSpec = useMemo(() => {
    if (activeSourceId.startsWith('saved:')) {
      const id = activeSourceId.slice('saved:'.length);
      const found = savedDesigns.find((d) => d.id === id);
      if (found) {
        return {
          sourceLabel: found.title,
          brandName: found.state.brandName || state.brandName,
          shape: found.state.shape,
          length: found.state.length,
          nails: found.state.nails,
          toes: found.state.toes,
          primaryFinger: 'index',
          accentFinger: 'ring',
        };
      }
    }

    if (activeSourceId.startsWith('moodboard:')) {
      const id = activeSourceId.slice('moodboard:'.length);
      const preset = MOODBOARD_PRESETS.find((p) => p.id === id);
      if (preset) {
        const nails = {
          thumb: { ...preset.primary },
          index: { ...preset.primary },
          middle: { ...preset.primary },
          ring: { ...preset.primary },
          pinky: { ...preset.primary },
        };
        nails[preset.accentFinger] = { ...preset.accent };
        const toes = {
          big: { ...preset.toe },
          second: { ...preset.toe },
          middle: { ...preset.toe },
          fourth: { ...preset.toe },
          pinky: { ...preset.toe },
        };
        const primaryFinger: FingerId = preset.accentFinger === 'index' ? 'middle' : 'index';
        return {
          sourceLabel: t.moodboards.items[preset.key].name,
          brandName: state.brandName,
          shape: preset.shape,
          length: preset.length,
          nails,
          toes,
          primaryFinger,
          accentFinger: preset.accentFinger,
        };
      }
    }

    return {
      sourceLabel: t.techCard.sourceLive,
      brandName: state.brandName,
      shape: state.shape,
      length: state.length,
      nails: state.nails,
      toes: state.toes,
      primaryFinger: state.selectedFinger !== 'all' ? state.selectedFinger : 'index',
      accentFinger: 'ring',
    };
  }, [activeSourceId, savedDesigns, state, t]);

  const primary = resolved.nails[resolved.primaryFinger];
  const accent = resolved.nails[resolved.accentFinger];
  const hasAccent =
    accent.color !== primary.color ||
    accent.finish !== primary.finish ||
    accent.frenchStyle !== primary.frenchStyle;
  const primaryToe = resolved.toes.big;

  const formatFinishSummary = (d: NailDesign) => {
    const parts: string[] = [t.finishes[d.finish]];
    if (d.finish === 'chrome') parts[0] += ` (${d.chromeIntensity}%)`;
    if (d.finish === 'glitter') parts[0] += ` (${d.glitterDensity}%)`;
    if (d.frenchStyle !== 'none') parts.push(`${t.frenchStyles[d.frenchStyle]} (${d.frenchColor})`);
    if (d.ombreEnabled) parts.push(`Ombre (${d.ombreColor})`);
    return parts.join(' · ');
  };

  const pressOnSummary = useMemo(() => {
    if (!pressOnProfile) return '';
    return FINGER_KEYS.map((fid) => `${t.fingers[fid]} #${mmToPressOnSize(pressOnProfile.rightMm[fid])}`).join(' · ');
  }, [pressOnProfile, t.fingers]);

  const nextRefillDate = useMemo(() => {
    const base = new Date(`${lastDate}T12:00:00`);
    if (Number.isNaN(base.getTime())) return '';
    base.setDate(base.getDate() + cycleDays);
    return base.toISOString().slice(0, 10);
  }, [lastDate, cycleDays]);

  const daysUntilRefill = useMemo(() => {
    if (!nextRefillDate) return 0;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(`${nextRefillDate}T00:00:00`);
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }, [nextRefillDate]);

  const showHand = scope === 'hand' || scope === 'both';
  const showFoot = scope === 'foot' || scope === 'both';

  const buildSpecText = () => {
    return [
      `${resolved.brandName} — ${t.techCard.cardTitle} (${resolved.sourceLabel})`,
      showHand ? `${t.techCard.shapeLength}: ${t.shapes[resolved.shape]} (${t.lengths[resolved.length]})` : '',
      showHand ? `${t.techCard.baseShade}: ${primary.brandLabel || primary.color} (${primary.color})` : '',
      showHand ? `${t.techCard.finishSpec}: ${formatFinishSummary(primary)}` : '',
      showHand && hasAccent
        ? `${t.techCard.accentFinger} (${t.fingers[resolved.accentFinger]}): ${accent.brandLabel || accent.color} · ${formatFinishSummary(accent)}`
        : '',
      showFoot
        ? `${t.techCard.pedicureShade}: ${primaryToe.brandLabel || primaryToe.color} (${primaryToe.color}) · ${formatFinishSummary(primaryToe)}`
        : '',
      includePressOn && pressOnSummary ? `${t.techCard.pressOnSizes}: ${pressOnSummary}` : '',
      `${t.techCard.nextRefillDue}: ${nextRefillDate}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopy = async () => {
    if (!onConsumeExport()) return;
    triggerTactile(10);
    try {
      await navigator.clipboard.writeText(buildSpecText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadPng = () => {
    if (!onConsumeExport()) return;
    triggerTactile(12);

    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = scope === 'both' ? 760 : 620;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FAF8F7';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#E8E2E0';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.fillStyle = '#8C3B4D';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(`${resolved.brandName.toUpperCase()} · ${resolved.sourceLabel}`, 56, 74);

    ctx.fillStyle = '#1E1818';
    ctx.font = '600 36px Georgia, serif';
    ctx.fillText(t.techCard.cardTitle, 56, 120);

    let yCursor = 158;

    if (showHand) {
      FINGER_KEYS.forEach((fk, i) => {
        const x = 56 + i * 86;
        ctx.fillStyle = resolved.nails[fk].color;
        ctx.beginPath();
        ctx.roundRect(x, yCursor, 68, 84, 34);
        ctx.fill();
        ctx.strokeStyle = '#D8D0CE';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#6B5E5B';
        ctx.font = '500 13px sans-serif';
        ctx.fillText(t.fingers[fk], x + 8, yCursor + 106);
      });
      yCursor += 136;
    }

    if (showFoot) {
      TOE_KEYS.forEach((tk, i) => {
        const x = 56 + i * 86;
        ctx.fillStyle = resolved.toes[tk].color;
        ctx.beginPath();
        ctx.roundRect(x, yCursor, 68, 56, 20);
        ctx.fill();
        ctx.strokeStyle = '#D8D0CE';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#6B5E5B';
        ctx.font = '500 12px sans-serif';
        ctx.fillText(t.toes[tk], x + 8, yCursor + 76);
      });
      yCursor += 108;
    }

    const lines: Array<[string, string]> = [];
    if (showHand) {
      lines.push([t.techCard.shapeLength, `${t.shapes[resolved.shape]} · ${t.lengths[resolved.length]}`]);
      lines.push([t.techCard.baseShade, `${primary.brandLabel || primary.color} (${primary.color})`]);
      lines.push([t.techCard.finishSpec, formatFinishSummary(primary)]);
      if (hasAccent) {
        lines.push([t.techCard.accentFinger, `${accent.brandLabel || accent.color} · ${formatFinishSummary(accent)}`]);
      }
    }
    if (showFoot) {
      lines.push([t.techCard.pedicureShade, `${primaryToe.brandLabel || primaryToe.color} · ${formatFinishSummary(primaryToe)}`]);
    }
    if (includePressOn && pressOnSummary) {
      lines.push([t.techCard.pressOnSizes, pressOnSummary]);
    }
    lines.push([t.techCard.nextRefillDue, nextRefillDate]);

    lines.slice(0, 6).forEach(([label, val], idx) => {
      const y = yCursor + 12 + idx * 46;
      ctx.fillStyle = '#6B5E5B';
      ctx.font = '500 15px sans-serif';
      ctx.fillText(label, 56, y);

      ctx.fillStyle = '#1E1818';
      ctx.font = '600 16px sans-serif';
      ctx.fillText(val.slice(0, 64), 310, y);

      ctx.strokeStyle = '#E8E2E0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(56, y + 14);
      ctx.lineTo(904, y + 14);
      ctx.stroke();
    });

    const link = document.createElement('a');
    link.download = `nailcraft-salon-card-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.tech_card.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : `${remainingUses}/2 ${t.freeUsesLeft}`}
        </span>
      </div>

      {/* Design Source & Scope Chooser */}
      <div className="rounded-2xl border border-[#E8E2E0] bg-white p-3.5 space-y-3">
        <div>
          <label className="block text-[11px] font-semibold text-[#1E1818] mb-1.5">
            {t.techCard.designSource}
          </label>
          <select
            value={activeSourceId}
            onChange={(e) => {
              triggerTactile(5);
              updateSourceId(e.target.value);
            }}
            className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-2.5 text-xs font-medium text-[#1E1818] min-h-[42px]"
          >
            <option value="live">{t.techCard.sourceLive}</option>
            {savedDesigns.length > 0 && (
              <optgroup label={t.techCard.sourceWardrobeGroup}>
                {savedDesigns.map((d) => (
                  <option key={d.id} value={`saved:${d.id}`}>
                    {d.title} ({d.occasion})
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label={t.techCard.sourceMoodboardsGroup}>
              {MOODBOARD_PRESETS.map((preset) => (
                <option key={preset.id} value={`moodboard:${preset.id}`}>
                  {t.moodboards.items[preset.key].name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div>
          <span className="block text-[11px] font-semibold text-[#1E1818] mb-1.5">
            {t.techCard.cardScope}
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['hand', 'foot', 'both'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => {
                  triggerTactile(6);
                  setScope(sc);
                }}
                className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] ${
                  scope === sc
                    ? 'bg-[#8C3B4D] text-white'
                    : 'bg-[#FAF8F7] text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
                }`}
              >
                {sc === 'hand'
                  ? t.techCard.scopeHand
                  : sc === 'foot'
                    ? t.techCard.scopeFoot
                    : t.techCard.scopeBoth}
              </button>
            ))}
          </div>
        </div>

        {pressOnProfile && (
          <label className="flex items-center gap-2 text-xs text-[#1E1818] cursor-pointer pt-0.5">
            <input
              type="checkbox"
              checked={includePressOn}
              onChange={(e) => setIncludePressOn(e.target.checked)}
              className="accent-[#8C3B4D] w-4 h-4 rounded"
            />
            <span>{t.techCard.pressOnSizes}</span>
          </label>
        )}
      </div>

      {/* Spec Card Preview */}
      <div className="rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="font-display text-lg font-semibold text-[#1E1818]">{t.techCard.cardTitle}</h4>
            <p className="text-[11px] text-[#8C3B4D] font-medium">{resolved.sourceLabel}</p>
          </div>
          <span className="text-[11px] font-medium text-[#6B5E5B] shrink-0">{resolved.brandName}</span>
        </div>

        {showHand && (
          <div className="flex items-center gap-2 py-1">
            {FINGER_KEYS.map((fid) => (
              <div key={fid} className="flex flex-col items-center gap-1 flex-1 min-w-0">
                <span
                  className="w-full h-8 rounded-t-full rounded-b-lg border border-black/10"
                  style={{ backgroundColor: resolved.nails[fid].color }}
                />
                <span className="text-[10px] text-[#6B5E5B] truncate max-w-full">{t.fingers[fid]}</span>
              </div>
            ))}
          </div>
        )}

        {showFoot && (
          <div className="flex items-center gap-2 py-1">
            {TOE_KEYS.map((tid) => (
              <div key={tid} className="flex flex-col items-center gap-1 flex-1 min-w-0">
                <span
                  className="w-full h-6 rounded-t-xl rounded-b-md border border-black/10"
                  style={{ backgroundColor: resolved.toes[tid].color }}
                />
                <span className="text-[10px] text-[#6B5E5B] truncate max-w-full">{t.toes[tid]}</span>
              </div>
            ))}
          </div>
        )}

        <dl className="divide-y divide-[#E8E2E0] text-xs">
          {showHand && (
            <>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-[#6B5E5B]">{t.techCard.shapeLength}</dt>
                <dd className="font-medium text-[#1E1818]">
                  {t.shapes[resolved.shape]} · {t.lengths[resolved.length]}
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-[#6B5E5B]">{t.techCard.baseShade}</dt>
                <dd className="font-medium text-[#1E1818] font-mono-num truncate">
                  {primary.brandLabel || primary.color}
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-[#6B5E5B]">{t.techCard.finishSpec}</dt>
                <dd className="font-medium text-[#1E1818] text-end">
                  {formatFinishSummary(primary)}
                </dd>
              </div>
              {hasAccent && (
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-[#6B5E5B]">{t.techCard.accentFinger}</dt>
                  <dd className="font-medium text-[#1E1818] font-mono-num text-end">
                    {accent.brandLabel || accent.color} · {t.finishes[accent.finish]}
                  </dd>
                </div>
              )}
            </>
          )}

          {showFoot && (
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-[#6B5E5B]">{t.techCard.pedicureShade}</dt>
              <dd className="font-medium text-[#1E1818] font-mono-num text-end truncate">
                {primaryToe.brandLabel || primaryToe.color} · {formatFinishSummary(primaryToe)}
              </dd>
            </div>
          )}

          {includePressOn && pressOnSummary && (
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-[#6B5E5B] shrink-0">{t.techCard.pressOnSizes}</dt>
              <dd className="font-medium text-[#1E1818] font-mono-num text-end text-[11px]">
                {pressOnSummary}
              </dd>
            </div>
          )}
        </dl>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8C3B4D] py-2.5 px-3 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[44px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.techCard.downloadPng}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E2E0] bg-white py-2.5 px-3 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D]/40 transition-colors min-h-[44px]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? t.techCard.copied : t.techCard.copySummary}</span>
          </button>
        </div>
      </div>

      {/* Refill Tracker */}
      <div className="rounded-2xl border border-[#E8E2E0] bg-white p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#8C3B4D]" />
          <h4 className="text-xs font-semibold text-[#1E1818]">{t.techCard.refillTracker}</h4>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-[#6B5E5B] mb-1">{t.techCard.lastSalonDate}</label>
            <input
              type="date"
              value={lastDate}
              onChange={(e) => setLastDate(e.target.value)}
              className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-2.5 py-2 text-xs font-mono-num text-[#1E1818] min-h-[40px]"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#6B5E5B] mb-1">{t.techCard.cycleDays}</label>
            <select
              value={cycleDays}
              onChange={(e) => setCycleDays(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-2.5 py-2 text-xs text-[#1E1818] min-h-[40px]"
            >
              <option value={14}>14 days</option>
              <option value={21}>21 days</option>
              <option value={28}>28 days</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#E8E2E0] text-xs">
          <span className="text-[#6B5E5B]">{t.techCard.nextRefillDue}</span>
          <span className="font-mono-num font-semibold text-[#8C3B4D]">
            {nextRefillDate} · {Math.max(0, daysUntilRefill)} {t.techCard.daysRemaining}
          </span>
        </div>
      </div>
    </div>
  );
};
