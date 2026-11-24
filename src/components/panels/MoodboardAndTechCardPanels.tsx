import React, { useState } from 'react';
import { Calendar, Check, Copy, Download } from 'lucide-react';
import { MOODBOARD_PRESETS } from '../../data/catalog';
import { TranslationDict } from '../../i18n/translations';
import { MoodboardPreset, StudioState } from '../../types/studio';
import { triggerTactile } from '../../utils/haptics';

interface MoodboardPanelProps {
  remainingUses: number;
  isPro: boolean;
  onApplyPreset: (preset: MoodboardPreset) => void;
  t: TranslationDict;
}

export const MoodboardPanel: React.FC<MoodboardPanelProps> = ({
  remainingUses,
  isPro,
  onApplyPreset,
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

              <button
                type="button"
                onClick={() => {
                  triggerTactile(10);
                  onApplyPreset(preset);
                }}
                className="w-full rounded-xl border border-[#8C3B4D]/30 bg-[#8C3B4D]/5 py-2.5 text-xs font-semibold text-[#8C3B4D] hover:bg-[#8C3B4D] hover:text-white transition-colors min-h-[44px]"
              >
                {t.moodboards.applyPreset}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface TechCardPanelProps {
  state: StudioState;
  remainingUses: number;
  isPro: boolean;
  onConsumeExport: () => boolean;
  t: TranslationDict;
}

export const TechCardPanel: React.FC<TechCardPanelProps> = ({
  state,
  remainingUses,
  isPro,
  onConsumeExport,
  t,
}) => {
  const [copied, setCopied] = useState(false);
  const [lastDate, setLastDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cycleDays, setCycleDays] = useState(21);

  const primary = state.nails.index;
  const ring = state.nails.ring;
  const hasAccent = ring.color !== primary.color || ring.finish !== primary.finish;

  const nextRefillDate = React.useMemo(() => {
    const base = new Date(`${lastDate}T12:00:00`);
    if (Number.isNaN(base.getTime())) return '';
    base.setDate(base.getDate() + cycleDays);
    return base.toISOString().slice(0, 10);
  }, [lastDate, cycleDays]);

  const daysUntilRefill = React.useMemo(() => {
    if (!nextRefillDate) return 0;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(`${nextRefillDate}T00:00:00`);
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }, [nextRefillDate]);

  const buildSpecText = () => {
    return [
      `${state.brandName} — ${t.techCard.cardTitle}`,
      `${t.techCard.shapeLength}: ${t.shapes[state.shape]} (${t.lengths[state.length]})`,
      `${t.techCard.baseShade}: ${primary.brandLabel || primary.color} (${primary.color})`,
      `${t.techCard.finishSpec}: ${t.finishes[primary.finish]}${
        primary.frenchStyle !== 'none' ? ` + ${t.frenchStyles[primary.frenchStyle]} (${primary.frenchColor})` : ''
      }${primary.ombreEnabled ? ` + Ombre (${primary.ombreColor})` : ''}`,
      hasAccent
        ? `${t.techCard.accentFinger} (${t.fingers.ring}): ${ring.brandLabel || ring.color} · ${t.finishes[ring.finish]}`
        : '',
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
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pearl paper background
    ctx.fillStyle = '#FAF8F7';
    ctx.fillRect(0, 0, 960, 600);

    // Subtle border frame
    ctx.strokeStyle = '#E8E2E0';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 912, 552);

    // Brand Header
    ctx.fillStyle = '#8C3B4D';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(state.brandName.toUpperCase(), 56, 76);

    ctx.fillStyle = '#1E1818';
    ctx.font = '600 38px Georgia, serif';
    ctx.fillText(t.techCard.cardTitle, 56, 124);

    // Color swatch strip
    const fingerKeys = ['thumb', 'index', 'middle', 'ring', 'pinky'] as const;
    fingerKeys.forEach((fk, i) => {
      const x = 56 + i * 86;
      ctx.fillStyle = state.nails[fk].color;
      ctx.beginPath();
      ctx.roundRect(x, 162, 68, 92, 34);
      ctx.fill();
      ctx.strokeStyle = '#D8D0CE';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#6B5E5B';
      ctx.font = '500 13px sans-serif';
      ctx.fillText(t.fingers[fk], x + 10, 276);
    });

    // Spec rows
    const lines = [
      [t.techCard.shapeLength, `${t.shapes[state.shape]} · ${t.lengths[state.length]}`],
      [t.techCard.baseShade, `${primary.brandLabel || primary.color} (${primary.color})`],
      [
        t.techCard.finishSpec,
        `${t.finishes[primary.finish]}${primary.frenchStyle !== 'none' ? ` · ${t.frenchStyles[primary.frenchStyle]}` : ''}`,
      ],
      [t.techCard.nextRefillDue, nextRefillDate],
    ];

    lines.forEach(([label, val], idx) => {
      const y = 338 + idx * 54;
      ctx.fillStyle = '#6B5E5B';
      ctx.font = '500 16px sans-serif';
      ctx.fillText(label, 56, y);

      ctx.fillStyle = '#1E1818';
      ctx.font = '600 18px sans-serif';
      ctx.fillText(val, 320, y);

      ctx.strokeStyle = '#E8E2E0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(56, y + 16);
      ctx.lineTo(904, y + 16);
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

      {/* Spec Card Preview */}
      <div className="rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-lg font-semibold text-[#1E1818]">{t.techCard.cardTitle}</h4>
          <span className="text-[11px] font-medium text-[#6B5E5B]">{state.brandName}</span>
        </div>

        <div className="flex items-center gap-2 py-1">
          {(['thumb', 'index', 'middle', 'ring', 'pinky'] as const).map((fid) => (
            <div key={fid} className="flex flex-col items-center gap-1 flex-1">
              <span
                className="w-full h-8 rounded-t-full rounded-b-lg border border-black/10"
                style={{ backgroundColor: state.nails[fid].color }}
              />
              <span className="text-[10px] text-[#6B5E5B] truncate">{t.fingers[fid]}</span>
            </div>
          ))}
        </div>

        <dl className="divide-y divide-[#E8E2E0] text-xs">
          <div className="py-2 flex justify-between gap-2">
            <dt className="text-[#6B5E5B]">{t.techCard.shapeLength}</dt>
            <dd className="font-medium text-[#1E1818]">
              {t.shapes[state.shape]} · {t.lengths[state.length]}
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
            <dd className="font-medium text-[#1E1818]">
              {t.finishes[primary.finish]}
              {primary.frenchStyle !== 'none' ? ` · ${t.frenchStyles[primary.frenchStyle]}` : ''}
            </dd>
          </div>
          {hasAccent && (
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-[#6B5E5B]">{t.techCard.accentFinger}</dt>
              <dd className="font-medium text-[#1E1818] font-mono-num">
                {ring.brandLabel || ring.color}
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
