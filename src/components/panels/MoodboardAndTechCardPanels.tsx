import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, Copy, Download, Receipt } from 'lucide-react';
import { mmToPressOnSize, MOODBOARD_PRESETS, SKIN_TONES } from '../../data/catalog';
import { TranslationDict } from '../../i18n/translations';
import { getRuntimeFreeTrialLimit } from '../../services/usageTracker';
import { track } from '../../services/track';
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
import { SingleNailPlate } from '../NailCanvas';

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
          {isPro ? t.unlimited : `${remainingUses}/${getRuntimeFreeTrialLimit()} ${t.freeUsesLeft}`}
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
  skinToneId: string;
  shape: NailShape;
  length: NailLength;
  nails: Record<FingerId, NailDesign>;
  toes: Record<ToeId, NailDesign>;
  primaryFinger: FingerId;
  accentFinger: FingerId;
}

const FINGER_KEYS: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const TOE_KEYS: ToeId[] = ['big', 'second', 'middle', 'fourth', 'pinky'];

function traceCanvasNailPath(
  ctx: CanvasRenderingContext2D,
  shape: NailShape,
  cx: number,
  cuticleY: number,
  w: number,
  h: number
) {
  const hw = w / 2;
  const tipY = cuticleY - h;
  const baseY = cuticleY - h * 0.05;
  const cDepth = h * 0.12;

  ctx.beginPath();
  ctx.moveTo(cx - hw, baseY);
  ctx.bezierCurveTo(cx - hw * 0.92, cuticleY + cDepth, cx + hw * 0.92, cuticleY + cDepth, cx + hw, baseY);

  switch (shape) {
    case 'almond':
      ctx.lineTo(cx + hw * 0.95, tipY + h * 0.45);
      ctx.bezierCurveTo(cx + hw * 0.85, tipY + h * 0.14, cx + hw * 0.36, tipY, cx, tipY);
      ctx.bezierCurveTo(cx - hw * 0.36, tipY, cx - hw * 0.85, tipY + h * 0.14, cx - hw * 0.95, tipY + h * 0.45);
      break;
    case 'stiletto':
      ctx.lineTo(cx + hw * 0.9, tipY + h * 0.56);
      ctx.quadraticCurveTo(cx + hw * 0.42, tipY + h * 0.16, cx, tipY - 3);
      ctx.quadraticCurveTo(cx - hw * 0.42, tipY + h * 0.16, cx - hw * 0.9, tipY + h * 0.56);
      break;
    case 'coffin': {
      const tipW = hw * 0.5;
      ctx.lineTo(cx + hw * 0.94, tipY + h * 0.4);
      ctx.lineTo(cx + tipW, tipY + 3);
      ctx.quadraticCurveTo(cx, tipY, cx - tipW, tipY + 3);
      ctx.lineTo(cx - hw * 0.94, tipY + h * 0.4);
      break;
    }
    case 'square':
    case 'squoval': {
      const r = shape === 'square' ? Math.min(7, hw * 0.28) : hw * 0.38;
      ctx.lineTo(cx + hw, tipY + r);
      ctx.quadraticCurveTo(cx + hw, tipY, cx + hw - r, tipY);
      ctx.lineTo(cx - hw + r, tipY);
      ctx.quadraticCurveTo(cx - hw, tipY, cx - hw, tipY + r);
      break;
    }
    case 'oval':
    default:
      ctx.lineTo(cx + hw, tipY + h * 0.32);
      ctx.bezierCurveTo(cx + hw, tipY + h * 0.04, cx + hw * 0.48, tipY, cx, tipY);
      ctx.bezierCurveTo(cx - hw * 0.48, tipY, cx - hw, tipY + h * 0.04, cx - hw, tipY + h * 0.32);
      break;
  }

  ctx.closePath();
}

function drawCanvasNailArt(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cuticleY: number,
  w: number,
  h: number,
  shape: NailShape,
  design: NailDesign
) {
  const tipY = cuticleY - h;
  const hw = w / 2;

  ctx.save();
  traceCanvasNailPath(ctx, shape, cx, cuticleY, w, h);
  ctx.clip();

  // 1. Base coat or vertical Ombre gradient
  if (design.ombreEnabled) {
    const grad = ctx.createLinearGradient(0, tipY, 0, cuticleY);
    const stop = Math.min(0.9, Math.max(0.1, design.ombreRatio / 100));
    grad.addColorStop(0, design.ombreColor);
    grad.addColorStop(stop, design.color);
    grad.addColorStop(1, design.color);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = design.color;
  }
  ctx.fillRect(cx - hw - 4, tipY - 6, w + 8, h + 18);

  // 2. French tip architecture
  const tipDepthRatio = (design.frenchWidth / 100) * 0.82;
  const tipBandY = tipY + h * tipDepthRatio;
  if (design.frenchStyle === 'classic') {
    ctx.fillStyle = design.frenchColor;
    ctx.beginPath();
    ctx.moveTo(cx - hw - 4, tipY - 6);
    ctx.lineTo(cx + hw + 4, tipY - 6);
    ctx.lineTo(cx + hw + 4, tipBandY + 8);
    ctx.quadraticCurveTo(cx, tipBandY - 12, cx - hw - 4, tipBandY + 8);
    ctx.closePath();
    ctx.fill();
  } else if (design.frenchStyle === 'micro') {
    ctx.fillStyle = design.frenchColor;
    ctx.beginPath();
    ctx.moveTo(cx - hw - 4, tipY - 6);
    ctx.lineTo(cx + hw + 4, tipY - 6);
    ctx.lineTo(cx + hw + 4, tipY + h * 0.14 + 4);
    ctx.quadraticCurveTo(cx, tipY + h * 0.08, cx - hw - 4, tipY + h * 0.14 + 4);
    ctx.closePath();
    ctx.fill();
  } else if (design.frenchStyle === 'deep_v') {
    ctx.fillStyle = design.frenchColor;
    ctx.beginPath();
    ctx.moveTo(cx - hw - 4, tipY - 6);
    ctx.lineTo(cx + hw + 4, tipY - 6);
    ctx.lineTo(cx + hw + 4, tipBandY + 18);
    ctx.lineTo(cx, tipY + h * 0.14);
    ctx.lineTo(cx - hw - 4, tipBandY + 18);
    ctx.closePath();
    ctx.fill();
  } else if (design.frenchStyle === 'double') {
    ctx.fillStyle = design.frenchColor;
    ctx.beginPath();
    ctx.moveTo(cx - hw - 4, tipY - 6);
    ctx.lineTo(cx + hw + 4, tipY - 6);
    ctx.lineTo(cx + hw + 4, tipY + h * 0.15 + 4);
    ctx.quadraticCurveTo(cx, tipY + h * 0.08, cx - hw - 4, tipY + h * 0.15 + 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = design.frenchColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - hw - 4, tipBandY + 7);
    ctx.quadraticCurveTo(cx, tipBandY - 9, cx + hw + 4, tipBandY + 7);
    ctx.stroke();
  }

  // 3. Cylindrical 3D shading
  const curveGrad = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0);
  curveGrad.addColorStop(0, 'rgba(26,14,12,0.18)');
  curveGrad.addColorStop(0.45, 'rgba(255,255,255,0.10)');
  curveGrad.addColorStop(1, 'rgba(26,14,12,0.18)');
  ctx.fillStyle = curveGrad;
  ctx.fillRect(cx - hw - 4, tipY - 6, w + 8, h + 18);

  // 4. Finish layers
  if (design.finish === 'chrome') {
    const chromeGrad = ctx.createLinearGradient(cx - hw, tipY, cx + hw, cuticleY);
    const alpha = Math.max(0.25, design.chromeIntensity / 100);
    chromeGrad.addColorStop(0, `rgba(255,255,255,${0.75 * alpha})`);
    chromeGrad.addColorStop(0.45, `rgba(244,220,230,${0.25 * alpha})`);
    chromeGrad.addColorStop(0.75, `rgba(255,247,235,${0.55 * alpha})`);
    chromeGrad.addColorStop(1, `rgba(214,220,232,${0.3 * alpha})`);
    ctx.fillStyle = chromeGrad;
    ctx.fillRect(cx - hw - 4, tipY - 6, w + 8, h + 18);
  } else if (design.finish === 'glitter') {
    const pts = [
      [-0.28, 0.2, 2.2],
      [0.15, 0.28, 1.9],
      [-0.1, 0.44, 2.5],
      [0.24, 0.56, 2.0],
      [-0.22, 0.7, 2.1],
      [0.06, 0.8, 2.4],
      [0.28, 0.36, 1.7],
      [-0.3, 0.52, 1.8],
    ];
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    pts.forEach(([rx, ry, r]) => {
      ctx.beginPath();
      ctx.arc(cx + rx * w, tipY + ry * h, r, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (design.finish === 'glossy') {
    const gloss = ctx.createLinearGradient(cx - hw, tipY, cx + hw, cuticleY);
    gloss.addColorStop(0, 'rgba(255,255,255,0.45)');
    gloss.addColorStop(0.45, 'rgba(255,255,255,0.08)');
    gloss.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gloss;
    ctx.fillRect(cx - hw - 4, tipY - 6, w + 8, h + 18);
  }

  ctx.restore();

  // Outer outline
  ctx.save();
  traceCanvasNailPath(ctx, shape, cx, cuticleY, w, h);
  ctx.strokeStyle = 'rgba(30,24,24,0.16)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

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
  const [copyFallbackText, setCopyFallbackText] = useState<string | null>(null);
  const [exportedPngUrl, setExportedPngUrl] = useState<string | null>(null);
  const [lastDate, setLastDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cycleDays, setCycleDays] = useState(21);

  useEffect(() => {
    setInternalSourceId(selectedSourceId);
  }, [selectedSourceId]);

  const activeSourceId = onChangeSourceId ? selectedSourceId : internalSourceId;
  const updateSourceId = (nextId: string) => {
    setInternalSourceId(nextId);
    onChangeSourceId?.(nextId);
    setExportedPngUrl(null);
    if (nextId.startsWith('saved:')) {
      const id = nextId.slice('saved:'.length);
      const found = savedDesigns.find((d) => d.id === id);
      if (found) {
        setScope(
          found.state.activeCanvas === 'split'
            ? 'both'
            : found.state.activeCanvas === 'foot'
              ? 'foot'
              : 'hand'
        );
      }
    }
  };

  const resolved: ResolvedCardSpec = useMemo(() => {
    if (activeSourceId.startsWith('saved:')) {
      const id = activeSourceId.slice('saved:'.length);
      const found = savedDesigns.find((d) => d.id === id);
      if (found) {
        return {
          sourceLabel: found.title,
          brandName: found.state.brandName || state.brandName,
          skinToneId: found.state.skinToneId || state.skinToneId,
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
          skinToneId: state.skinToneId,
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
      skinToneId: state.skinToneId,
      shape: state.shape,
      length: state.length,
      nails: state.nails,
      toes: state.toes,
      primaryFinger: state.selectedFinger !== 'all' ? state.selectedFinger : 'index',
      accentFinger: 'ring',
    };
  }, [activeSourceId, savedDesigns, state, t]);

  const skin = useMemo(
    () => SKIN_TONES.find((s) => s.id === resolved.skinToneId) ?? SKIN_TONES[1],
    [resolved.skinToneId]
  );

  const primary = resolved.nails[resolved.primaryFinger];
  const accent = resolved.nails[resolved.accentFinger];
  const hasAccent =
    accent.color !== primary.color ||
    accent.finish !== primary.finish ||
    accent.frenchStyle !== primary.frenchStyle ||
    accent.ombreEnabled !== primary.ombreEnabled;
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
    track('ExportClicked', { feature: 'tech_card_copy' });
    triggerTactile(10);
    const text = buildSpecText();
    setCopyFallbackText(null);

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
        return;
      }
    } catch {
      // Fall through to execCommand fallback (common inside embedded iframes)
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
        return;
      }
    } catch {
      // Fall through to visible manual copy box
    }

    setCopyFallbackText(text);
  };

  const renderAndDownloadPng = (withWatermark: boolean) => {
    triggerTactile(12);
    track('ExportClicked', { feature: withWatermark ? 'tech_card_preview' : 'tech_card_hd' });

    const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = scope === 'both' ? 780 : 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.direction = isRtl ? 'rtl' : 'ltr';

    ctx.fillStyle = '#FAF8F7';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#E8E2E0';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    const edgeX = isRtl ? canvas.width - 56 : 56;
    const oppositeX = isRtl ? 56 : canvas.width - 56;

    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.fillStyle = '#8C3B4D';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(`${resolved.brandName.toUpperCase()} · ${resolved.sourceLabel}`, edgeX, 74);

    ctx.fillStyle = '#1E1818';
    ctx.font = '600 34px Georgia, serif';
    ctx.fillText(t.techCard.cardTitle, edgeX, 120);

    let yCursor = 160;

    if (showHand) {
      const lengthMul =
        resolved.length === 'short'
          ? 74
          : resolved.length === 'medium'
            ? 88
            : resolved.length === 'long'
              ? 102
              : 114;

      FINGER_KEYS.forEach((fk, i) => {
        const idx = isRtl ? FINGER_KEYS.length - 1 - i : i;
        const cx = 110 + idx * 110;
        const cuticleY = yCursor + lengthMul;
        drawCanvasNailArt(ctx, cx, cuticleY, 54, lengthMul, resolved.shape, resolved.nails[fk]);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#6B5E5B';
        ctx.font = '500 14px sans-serif';
        ctx.fillText(t.fingers[fk], cx, cuticleY + 26);
      });
      yCursor += lengthMul + 54;
    }

    if (showFoot) {
      TOE_KEYS.forEach((tk, i) => {
        const idx = isRtl ? TOE_KEYS.length - 1 - i : i;
        const cx = 110 + idx * 110;
        const toeW = tk === 'big' ? 58 : 42;
        const toeH = tk === 'big' ? 48 : 38;
        const cuticleY = yCursor + 54;
        drawCanvasNailArt(ctx, cx, cuticleY, toeW, toeH, 'squoval', resolved.toes[tk]);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#6B5E5B';
        ctx.font = '500 13px sans-serif';
        ctx.fillText(t.toes[tk], cx, cuticleY + 24);
      });
      yCursor += 102;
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
      const y = yCursor + 12 + idx * 44;
      ctx.fillStyle = '#6B5E5B';
      ctx.font = '500 15px sans-serif';
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.fillText(label, edgeX, y);

      ctx.fillStyle = '#1E1818';
      ctx.font = '600 15px sans-serif';
      ctx.textAlign = isRtl ? 'left' : 'right';
      ctx.fillText(val.slice(0, 62), oppositeX, y);

      ctx.strokeStyle = '#E8E2E0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(56, y + 14);
      ctx.lineTo(904, y + 14);
      ctx.stroke();
    });

    if (withWatermark) {
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-0.35);
      ctx.fillStyle = 'rgba(140, 59, 77, 0.16)';
      ctx.font = '600 24px Georgia, serif';
      ctx.textAlign = 'center';
      for (let wy = -320; wy <= 320; wy += 145) {
        for (let wx = -440; wx <= 440; wx += 370) {
          ctx.fillText('Made with NailCraft Studio', wx, wy);
        }
      }
      ctx.restore();
    }

    const dataUrl = canvas.toDataURL('image/png');
    setExportedPngUrl(dataUrl);

    const filename = `nailcraft-salon-card-${Date.now()}.png`;
    const triggerDownload = (href: string, revoke?: () => void) => {
      const link = document.createElement('a');
      link.download = filename;
      link.href = href;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (link.parentNode) document.body.removeChild(link);
        revoke?.();
      }, 600);
    };

    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (blob) {
          const objUrl = URL.createObjectURL(blob);
          triggerDownload(objUrl, () => URL.revokeObjectURL(objUrl));
        } else {
          triggerDownload(dataUrl);
        }
      }, 'image/png');
    } else {
      triggerDownload(dataUrl);
    }
  };

  const handleDownloadPreviewPng = () => {
    renderAndDownloadPng(!isPro);
  };

  const handleDownloadCleanHdPng = () => {
    if (!isPro) {
      if (!onConsumeExport()) return;
    }
    renderAndDownloadPng(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.tech_card.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : t.proBadge}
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
                  setExportedPngUrl(null);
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
              onChange={(e) => {
                setIncludePressOn(e.target.checked);
                setExportedPngUrl(null);
              }}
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
          <div className="grid grid-cols-5 gap-1.5 py-1">
            {FINGER_KEYS.map((fid) => (
              <div key={fid} className="flex flex-col items-center gap-1 min-w-0">
                <svg viewBox="-16 -56 32 64" className="w-10 h-14 overflow-visible" aria-hidden="true">
                  <SingleNailPlate
                    idPrefix={`tech-hand-${fid}`}
                    design={resolved.nails[fid]}
                    shape={resolved.shape}
                    length={resolved.length}
                    width={24}
                    baseHeight={25}
                    isSelected={false}
                    skin={skin}
                    label={t.fingers[fid]}
                  />
                </svg>
                <span className="text-[10px] text-[#6B5E5B] truncate max-w-full">{t.fingers[fid]}</span>
              </div>
            ))}
          </div>
        )}

        {showFoot && (
          <div className="grid grid-cols-5 gap-1.5 py-1">
            {TOE_KEYS.map((tid) => (
              <div key={tid} className="flex flex-col items-center gap-1 min-w-0">
                <svg viewBox="-16 -24 32 32" className="w-9 h-8 overflow-visible" aria-hidden="true">
                  <SingleNailPlate
                    idPrefix={`tech-toe-${tid}`}
                    design={resolved.toes[tid]}
                    shape="squoval"
                    length="short"
                    width={tid === 'big' ? 24 : 18}
                    baseHeight={tid === 'big' ? 18 : 14}
                    isSelected={false}
                    skin={skin}
                    label={t.toes[tid]}
                  />
                </svg>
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
                    {accent.brandLabel || accent.color} · {formatFinishSummary(accent)}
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
            onClick={handleDownloadPreviewPng}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8C3B4D] py-2.5 px-3 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[44px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isPro ? t.techCard.downloadPng : `${t.techCard.downloadPng} (Preview)`}</span>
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

        {!isPro && (
          <button
            type="button"
            onClick={handleDownloadCleanHdPng}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5A267]/50 bg-[#FDFBF7] py-2.5 px-3 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D] transition-colors min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Clean HD PNG (No Watermark) · Pro</span>
          </button>
        )}

        {exportedPngUrl && (
          <div className="rounded-xl border border-[#E8E2E0] bg-white p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <Check className="w-3.5 h-3.5" />
                PNG
              </span>
              <a
                href={exportedPngUrl}
                download={`nailcraft-salon-card-${Date.now()}.png`}
                className="font-semibold text-[#8C3B4D] hover:underline"
              >
                {t.techCard.downloadPng}
              </a>
            </div>
            <img
              src={exportedPngUrl}
              alt={t.techCard.cardTitle}
              className="w-full rounded-lg border border-[#E8E2E0]"
            />
          </div>
        )}

        {copyFallbackText && (
          <textarea
            readOnly
            rows={4}
            value={copyFallbackText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-xl border border-[#E8E2E0] bg-white p-2.5 text-[11px] font-mono-num text-[#1E1818]"
          />
        )}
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
