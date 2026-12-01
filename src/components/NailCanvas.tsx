import React, { useId, useState } from 'react';
import { Camera, ImagePlus, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  getStudioFootPreset,
  getStudioHandPreset,
} from '../data/canvasTemplates';
import { SKIN_TONES } from '../data/catalog';
import { TranslationDict } from '../i18n/translations';
import {
  CustomCanvasTemplate,
  FingerId,
  NailAnchor,
  NailDesign,
  NailLength,
  NailShape,
  SkinTone,
  StudioState,
  ToeId,
  UserCustomCanvases,
} from '../types/studio';
import { triggerTactile } from '../utils/haptics';

interface NailCanvasProps {
  state: StudioState;
  customCanvases?: UserCustomCanvases;
  compactPreview?: boolean;
  onSelectFinger: (finger: FingerId | 'all') => void;
  onSelectToe: (toe: ToeId | 'all') => void;
  onChangeCanvasMode?: (mode: 'hand' | 'foot' | 'split') => void;
  onChangeBackgroundMode?: (mode: 'studio' | 'custom_photo') => void;
  onOpenCustomPhotoModal?: (kind: 'hand' | 'foot') => void;
  t: TranslationDict;
}

const LENGTH_SCALE: Record<NailLength, number> = {
  short: 0.92,
  medium: 1.18,
  long: 1.48,
  xl: 1.78,
};

export function getNailPath(
  shape: NailShape,
  w: number,
  baseH: number,
  length: NailLength
): { path: string; totalH: number } {
  const hw = w / 2;
  const scale = LENGTH_SCALE[length];
  const tipH = baseH * scale;
  const cuticleDepth = baseH * 0.14;
  const tipY = -tipH;

  // Natural U-shaped cuticle curve anchored at y = 0
  const baseArc = `M ${-hw},${-baseH * 0.08} C ${-hw * 0.92},${cuticleDepth} ${hw * 0.92},${cuticleDepth} ${hw},${-baseH * 0.08}`;

  switch (shape) {
    case 'almond': {
      return {
        totalH: tipH,
        path: `${baseArc} L ${hw * 0.96},${tipY + tipH * 0.45} C ${hw * 0.85},${tipY + tipH * 0.14} ${hw * 0.36},${tipY} 0,${tipY} C ${-hw * 0.36},${tipY} ${-hw * 0.85},${tipY + tipH * 0.14} ${-hw * 0.96},${tipY + tipH * 0.45} Z`,
      };
    }
    case 'stiletto': {
      return {
        totalH: tipH * 1.08,
        path: `${baseArc} L ${hw * 0.92},${tipY + tipH * 0.56} Q ${hw * 0.42},${tipY + tipH * 0.16} 0,${tipY - tipH * 0.06} Q ${-hw * 0.42},${tipY + tipH * 0.16} ${-hw * 0.92},${tipY + tipH * 0.56} Z`,
      };
    }
    case 'coffin': {
      const tipW = hw * 0.5;
      return {
        totalH: tipH,
        path: `${baseArc} L ${hw * 0.94},${tipY + tipH * 0.4} L ${tipW},${tipY + 1.5} Q 0,${tipY} ${-tipW},${tipY + 1.5} L ${-hw * 0.94},${tipY + tipH * 0.4} Z`,
      };
    }
    case 'square': {
      const r = Math.min(2.8, hw * 0.3);
      return {
        totalH: tipH,
        path: `${baseArc} L ${hw},${tipY + r} Q ${hw},${tipY} ${hw - r},${tipY} L ${-hw + r},${tipY} Q ${-hw},${tipY} ${-hw},${tipY + r} Z`,
      };
    }
    case 'squoval': {
      const r = hw * 0.38;
      return {
        totalH: tipH,
        path: `${baseArc} L ${hw},${tipY + r} Q ${hw},${tipY} ${hw - r},${tipY} L ${-hw + r},${tipY} Q ${-hw},${tipY} ${-hw},${tipY + r} Z`,
      };
    }
    case 'oval':
    default: {
      return {
        totalH: tipH,
        path: `${baseArc} L ${hw},${tipY + tipH * 0.32} C ${hw},${tipY + tipH * 0.04} ${hw * 0.48},${tipY} 0,${tipY} C ${-hw * 0.48},${tipY} ${-hw},${tipY + tipH * 0.04} ${-hw},${tipY + tipH * 0.32} Z`,
      };
    }
  }
}

export interface SingleNailProps {
  idPrefix: string;
  design: NailDesign;
  shape: NailShape;
  length: NailLength;
  width: number;
  baseHeight: number;
  isSelected: boolean;
  skin: SkinTone;
  onClick?: () => void;
  label: string;
}

export const SingleNailPlate: React.FC<SingleNailProps> = ({
  idPrefix,
  design,
  shape,
  length,
  width,
  baseHeight,
  isSelected,
  skin,
  onClick,
  label,
}) => {
  const { path, totalH } = getNailPath(shape, width, baseHeight, length);
  const cuticleDepth = baseHeight * 0.14;
  const tipY = -totalH;
  const hw = width / 2;

  const clipId = `${idPrefix}-clip`;
  const ombreId = `${idPrefix}-ombre`;
  const chromeId = `${idPrefix}-chrome`;
  const glossId = `${idPrefix}-gloss`;
  const curveShadeId = `${idPrefix}-c-curve`;
  const cuticleShadeId = `${idPrefix}-cuticle-shade`;

  const tipDepthRatio = (design.frenchWidth / 100) * 0.82;
  const tipBandY = tipY + totalH * tipDepthRatio;
  const stopPct = Math.min(90, Math.max(10, design.ombreRatio));

  return (
    <g
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        triggerTactile(8);
        onClick();
      }}
      onKeyDown={(e) => {
        if (!onClick) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className={onClick ? 'cursor-pointer focus:outline-none group' : undefined}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>

        <linearGradient id={ombreId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={design.ombreEnabled ? design.ombreColor : design.color} />
          <stop offset={`${stopPct}%`} stopColor={design.color} />
          <stop offset="100%" stopColor={design.color} />
        </linearGradient>

        {/* Realistic 3D cylindrical C-curve shading across nail plate */}
        <linearGradient id={curveShadeId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1A0E0C" stopOpacity="0.22" />
          <stop offset="18%" stopColor="#1A0E0C" stopOpacity="0.06" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.10" />
          <stop offset="82%" stopColor="#1A0E0C" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#1A0E0C" stopOpacity="0.22" />
        </linearGradient>

        {/* Soft cuticle shadow embedding plate naturally into skin */}
        <linearGradient id={cuticleShadeId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#1E100E" stopOpacity="0.24" />
          <stop offset="22%" stopColor="#1E100E" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#1E100E" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={chromeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.82 * (design.chromeIntensity / 100)} />
          <stop offset="35%" stopColor="#F4DCE6" stopOpacity={0.26 * (design.chromeIntensity / 100)} />
          <stop offset="68%" stopColor="#FFF7EB" stopOpacity={0.62 * (design.chromeIntensity / 100)} />
          <stop offset="100%" stopColor="#D6DCE8" stopOpacity={0.32 * (design.chromeIntensity / 100)} />
        </linearGradient>

        <linearGradient id={glossId} x1="0" y1="0" x2="1" y2="0.45">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Selection ring around nail plate */}
      {isSelected && (
        <path
          d={path}
          fill="none"
          stroke="#8C3B4D"
          strokeWidth="2.4"
          strokeOpacity="0.9"
          transform="scale(1.1)"
          style={{ transformOrigin: '0px -8px' }}
        />
      )}

      {/* Natural drop shadow beneath nail tip & cuticle */}
      <path d={path} fill={skin.shadow} opacity="0.42" transform="translate(0, 1.1)" />

      {/* Main clipped nail layers */}
      <g clipPath={`url(#${clipId})`}>
        {/* 1. Base coat or Ombre gradient */}
        <rect
          x={-hw - 3}
          y={tipY - 8}
          width={width + 6}
          height={totalH + cuticleDepth + 16}
          fill={design.ombreEnabled ? `url(#${ombreId})` : design.color}
        />

        {/* 2. French Tip Architecture */}
        {design.frenchStyle === 'classic' && (
          <path
            d={`M ${-hw - 2},${tipY - 6} L ${hw + 2},${tipY - 6} L ${hw + 2},${tipBandY + 3.5} Q 0,${tipBandY - 5.5} ${-hw - 2},${tipBandY + 3.5} Z`}
            fill={design.frenchColor}
          />
        )}

        {design.frenchStyle === 'micro' && (
          <path
            d={`M ${-hw - 2},${tipY - 6} L ${hw + 2},${tipY - 6} L ${hw + 2},${tipY + totalH * 0.13 + 2} Q 0,${tipY + totalH * 0.08} ${-hw - 2},${tipY + totalH * 0.13 + 2} Z`}
            fill={design.frenchColor}
          />
        )}

        {design.frenchStyle === 'deep_v' && (
          <path
            d={`M ${-hw - 2},${tipY - 6} L ${hw + 2},${tipY - 6} L ${hw + 2},${tipBandY + 8} L 0,${tipY + totalH * 0.12} L ${-hw - 2},${tipBandY + 8} Z`}
            fill={design.frenchColor}
          />
        )}

        {design.frenchStyle === 'double' && (
          <>
            <path
              d={`M ${-hw - 2},${tipY - 6} L ${hw + 2},${tipY - 6} L ${hw + 2},${tipY + totalH * 0.14 + 2} Q 0,${tipY + totalH * 0.08} ${-hw - 2},${tipY + totalH * 0.14 + 2} Z`}
              fill={design.frenchColor}
            />
            <path
              d={`M ${-hw - 2},${tipBandY + 3} Q 0,${tipBandY - 4.5} ${hw + 2},${tipBandY + 3}`}
              fill="none"
              stroke={design.frenchColor}
              strokeWidth="1.9"
            />
          </>
        )}

        {/* 3. Realistic 3D C-Curve & Cuticle Depth */}
        <rect
          x={-hw - 2}
          y={tipY - 6}
          width={width + 4}
          height={totalH + cuticleDepth + 12}
          fill={`url(#${curveShadeId})`}
        />
        <rect
          x={-hw - 2}
          y={tipY - 6}
          width={width + 4}
          height={totalH + cuticleDepth + 12}
          fill={`url(#${cuticleShadeId})`}
        />

        {/* 4. Finish Layers */}
        {design.finish === 'chrome' && (
          <rect
            x={-hw - 2}
            y={tipY - 6}
            width={width + 4}
            height={totalH + cuticleDepth + 12}
            fill={`url(#${chromeId})`}
          />
        )}

        {design.finish === 'glitter' && (
          <g opacity={0.4 + (design.glitterDensity / 100) * 0.6}>
            {[
              [-0.28, 0.18, 1.0],
              [0.14, 0.25, 0.85],
              [-0.1, 0.42, 1.15],
              [0.26, 0.55, 0.9],
              [-0.24, 0.68, 0.95],
              [0.05, 0.78, 1.1],
              [0.3, 0.36, 0.7],
              [-0.32, 0.5, 0.75],
              [0.18, 0.66, 1.0],
              [-0.04, 0.12, 0.8],
              [0.22, 0.85, 0.75],
              [-0.18, 0.86, 0.9],
            ].map(([rx, ry, r], idx) => (
              <circle
                key={idx}
                cx={rx * width}
                cy={tipY + ry * totalH}
                r={r}
                fill={idx % 3 === 0 ? '#FFF7DF' : '#FFFFFF'}
              />
            ))}
          </g>
        )}

        {design.finish === 'matte' ? (
          <rect
            x={-hw - 2}
            y={tipY - 6}
            width={width + 4}
            height={totalH + cuticleDepth + 12}
            fill="#FFFFFF"
            opacity="0.06"
          />
        ) : (
          /* Realistic Studio Overhead Gel Reflection */
          <path
            d={`M ${-hw * 0.54},${tipY + totalH * 0.14} C ${-hw * 0.6},${tipY + totalH * 0.44} ${-hw * 0.54},${-baseHeight * 0.18} ${-hw * 0.32},${-baseHeight * 0.04} L ${-hw * 0.14},${-baseHeight * 0.04} C ${-hw * 0.28},${-baseHeight * 0.22} ${-hw * 0.3},${tipY + totalH * 0.36} ${-hw * 0.26},${tipY + totalH * 0.14} Z`}
            fill={`url(#${glossId})`}
          />
        )}
      </g>

      {/* Delicate cuticle & rim border */}
      <path d={path} fill="none" stroke={skin.creases} strokeWidth="0.65" strokeOpacity="0.55" />
    </g>
  );
};

export const NailCanvas: React.FC<NailCanvasProps> = ({
  state,
  customCanvases,
  compactPreview = false,
  onSelectFinger,
  onSelectToe,
  onChangeCanvasMode,
  onChangeBackgroundMode,
  onOpenCustomPhotoModal,
  t,
}) => {
  const uid = useId().replace(/:/g, '');
  const skin = SKIN_TONES.find((s) => s.id === state.skinToneId) || SKIN_TONES[1];
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const bgMode = state.canvasBackgroundMode || 'studio';
  const fingerOrder: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
  const toeOrder: ToeId[] = ['big', 'second', 'middle', 'fourth', 'pinky'];

  const renderPhotoStage = (
    kind: 'hand' | 'foot',
    imageSrc: string,
    imageFilter: string | undefined,
    anchors: Record<string, NailAnchor>,
    customTemplate?: CustomCanvasTemplate
  ) => {
    const isCustom = bgMode === 'custom_photo';
    const hasImage = Boolean(imageSrc) && !failedImages[imageSrc];
    const transform = customTemplate?.photoTransform;
    const transformCss = transform
      ? `translate(${(transform.offsetX / 300) * 100}%, ${(transform.offsetY / 400) * 100}%) scale(${transform.scale}) rotate(${transform.rotation}deg)`
      : undefined;

    const isSplit = state.activeCanvas === 'split';
    const stageSizeClass = compactPreview
      ? isSplit
        ? 'max-lg:w-[136px] max-lg:h-[181px] lg:w-full lg:max-w-[330px] lg:h-auto'
        : 'max-lg:w-[156px] max-lg:h-[208px] lg:w-full lg:max-w-[360px] lg:h-auto'
      : isSplit
        ? 'w-full max-w-[148px] sm:max-w-[290px] lg:max-w-[330px]'
        : 'w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[360px]';

    if (isCustom && !customTemplate) {
      return (
        <div
          className={`${stageSizeClass} aspect-[3/4] rounded-3xl border border-dashed border-[#D8CECB] bg-white/75 backdrop-blur-sm ${
            compactPreview ? 'p-3 gap-2' : 'p-6 gap-3.5'
          } flex flex-col items-center justify-center text-center shadow-sm`}
        >
          <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-2xl bg-[#8C3B4D]/10 text-[#8C3B4D] flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5 lg:w-6 lg:h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-sm lg:text-lg font-semibold text-[#1E1818]">
              {kind === 'hand' ? t.customPhoto.emptyHandTitle : t.customPhoto.emptyFootTitle}
            </h3>
            {!compactPreview && (
              <p className="text-xs text-[#6B5E5B] leading-relaxed max-w-[240px]">
                {t.customPhoto.emptyHint}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5 w-full max-w-[200px]">
            {onOpenCustomPhotoModal && (
              <button
                type="button"
                onClick={() => onOpenCustomPhotoModal(kind)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8C3B4D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[38px]"
              >
                <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.customPhoto.uploadBtn}</span>
              </button>
            )}
            {onChangeBackgroundMode && (
              <button
                type="button"
                onClick={() => onChangeBackgroundMode('studio')}
                className="text-[11px] font-medium text-[#6B5E5B] hover:text-[#1E1818] py-1"
              >
                {t.customPhoto.studioModel}
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative ${stageSizeClass} aspect-[3/4] rounded-2xl lg:rounded-3xl overflow-hidden bg-[#F4EFEA] border border-[#E8E2E0]/80 shadow-[0_14px_32px_rgba(30,24,24,0.10)] select-none`}
        onClick={() => (kind === 'hand' ? onSelectFinger('all') : onSelectToe('all'))}
      >
        {/* Realistic Human Hand / Foot Base Photo */}
        {hasImage ? (
          <img
            src={imageSrc}
            alt={kind === 'hand' ? t.handCanvas : t.footCanvas}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setFailedImages((prev) => ({ ...prev, [imageSrc]: true }))}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-transform duration-200"
            style={{
              filter: imageFilter,
              transform: transformCss,
              transformOrigin: 'center center',
            }}
          />
        ) : (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#6B5E5B]"
            style={{ background: `radial-gradient(circle at center, ${skin.highlight}, ${skin.base})` }}
          >
            <Sparkles className="w-6 h-6 text-[#8C3B4D]" />
            <span className="text-xs font-medium">
              {kind === 'hand' ? t.handCanvas : t.footCanvas}
            </span>
          </div>
        )}

        {/* Quick Edit Floating Button when viewing custom photo */}
        {isCustom && customTemplate && onOpenCustomPhotoModal && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenCustomPhotoModal(kind);
            }}
            aria-label={t.customPhoto.uploadOrEdit}
            className="absolute top-3 end-3 z-10 inline-flex items-center gap-1.5 rounded-xl bg-white/90 backdrop-blur-md border border-[#E8E2E0] px-2.5 py-1.5 text-[11px] font-medium text-[#1E1818] shadow-xs hover:border-[#8C3B4D] transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C3B4D]" />
            <span>{t.customPhoto.uploadBtn}</span>
          </button>
        )}

        {/* Pixel-Aligned Interactive Nail Plates Overlay */}
        <svg viewBox="0 0 300 400" className="relative z-[5] w-full h-full">
          {kind === 'hand'
            ? fingerOrder.map((fid) => {
                const anchor = anchors[fid];
                if (!anchor) return null;
                return (
                  <g
                    key={fid}
                    transform={`translate(${anchor.x}, ${anchor.y}) rotate(${anchor.angle})`}
                  >
                    <SingleNailPlate
                      idPrefix={`${uid}-hand-${fid}`}
                      design={state.nails[fid]}
                      shape={state.shape}
                      length={state.length}
                      width={anchor.width}
                      baseHeight={anchor.baseHeight}
                      isSelected={state.selectedFinger === fid}
                      skin={skin}
                      onClick={() => onSelectFinger(fid)}
                      label={t.fingers[fid]}
                    />
                  </g>
                );
              })
            : toeOrder.map((tid) => {
                const anchor = anchors[tid];
                if (!anchor) return null;
                return (
                  <g
                    key={tid}
                    transform={`translate(${anchor.x}, ${anchor.y}) rotate(${anchor.angle})`}
                  >
                    <SingleNailPlate
                      idPrefix={`${uid}-foot-${tid}`}
                      design={state.toes[tid]}
                      shape={tid === 'pinky' ? 'oval' : 'squoval'}
                      length="short"
                      width={anchor.width}
                      baseHeight={anchor.baseHeight}
                      isSelected={state.selectedToe === tid}
                      skin={skin}
                      onClick={() => onSelectToe(tid)}
                      label={t.toes[tid]}
                    />
                  </g>
                );
              })}
        </svg>
      </div>
    );
  };

  const renderHand = () => {
    const studioHand = getStudioHandPreset(state.skinToneId);
    const customHand = customCanvases?.hand;
    const useCustom = bgMode === 'custom_photo';

    return (
      <div className="relative flex flex-col items-center justify-center w-full">
        {renderPhotoStage(
          'hand',
          useCustom ? customHand?.photoDataUrl || '' : studioHand.src,
          useCustom ? undefined : studioHand.filter,
          useCustom && customHand ? customHand.anchors : studioHand.anchors,
          useCustom ? customHand : undefined
        )}

        {/* Finger Selector Strip */}
        <div
          className={`mt-2 flex items-center gap-1.5 max-w-full ${
            compactPreview
              ? 'flex-nowrap overflow-x-auto studio-scroll px-1 lg:flex-wrap lg:justify-center'
              : 'flex-wrap justify-center'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              triggerTactile(6);
              onSelectFinger('all');
            }}
            className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] lg:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              compactPreview ? 'min-h-[30px] lg:min-h-[36px]' : 'min-h-[32px] sm:min-h-[36px]'
            } ${
              state.selectedFinger === 'all'
                ? 'bg-[#8C3B4D] text-white'
                : 'bg-white/85 text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
            }`}
          >
            {t.allNails}
          </button>
          {fingerOrder.map((fid) => (
            <button
              key={fid}
              type="button"
              onClick={() => {
                triggerTactile(6);
                onSelectFinger(fid);
              }}
              className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] lg:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                compactPreview ? 'min-h-[30px] lg:min-h-[36px]' : 'min-h-[32px] sm:min-h-[36px]'
              } ${
                state.selectedFinger === fid
                  ? 'bg-[#8C3B4D] text-white'
                  : 'bg-white/85 text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
              }`}
            >
              {t.fingers[fid]}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderFoot = () => {
    const studioFoot = getStudioFootPreset(state.skinToneId);
    const customFoot = customCanvases?.foot;
    const useCustom = bgMode === 'custom_photo';

    return (
      <div className="relative flex flex-col items-center justify-center w-full">
        {renderPhotoStage(
          'foot',
          useCustom ? customFoot?.photoDataUrl || '' : studioFoot.src,
          useCustom ? undefined : studioFoot.filter,
          useCustom && customFoot ? customFoot.anchors : studioFoot.anchors,
          useCustom ? customFoot : undefined
        )}

        {/* Toe Selector Strip */}
        <div
          className={`mt-2 flex items-center gap-1.5 max-w-full ${
            compactPreview
              ? 'flex-nowrap overflow-x-auto studio-scroll px-1 lg:flex-wrap lg:justify-center'
              : 'flex-wrap justify-center'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              triggerTactile(6);
              onSelectToe('all');
            }}
            className={`px-2.5 lg:px-3 py-1 lg:py-1.5 rounded-lg text-[11px] lg:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              compactPreview ? 'min-h-[30px] lg:min-h-[36px]' : 'min-h-[36px]'
            } ${
              state.selectedToe === 'all'
                ? 'bg-[#8C3B4D] text-white'
                : 'bg-white/85 text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
            }`}
          >
            {t.allNails}
          </button>
          {toeOrder.map((tid) => (
            <button
              key={tid}
              type="button"
              onClick={() => {
                triggerTactile(6);
                onSelectToe(tid);
              }}
              className={`px-2 lg:px-2.5 py-1 lg:py-1.5 rounded-lg text-[11px] lg:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                compactPreview ? 'min-h-[30px] lg:min-h-[36px]' : 'min-h-[36px]'
              } ${
                state.selectedToe === tid
                  ? 'bg-[#8C3B4D] text-white'
                  : 'bg-white/85 text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
              }`}
            >
              {t.toes[tid]}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const activePhotoTarget: 'hand' | 'foot' = state.activeCanvas === 'foot' ? 'foot' : 'hand';

  return (
    <div className="relative flex flex-col items-center justify-between w-full h-full gap-2">
      {/* Canvas Mode + Photo Base Switcher */}
      {(onChangeCanvasMode || onChangeBackgroundMode) && (
        <div
          className={`flex items-center gap-1.5 max-w-full ${
            compactPreview
              ? 'flex-nowrap overflow-x-auto studio-scroll lg:flex-wrap lg:justify-center'
              : 'flex-wrap justify-center'
          }`}
        >
          {onChangeCanvasMode && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/85 backdrop-blur-md border border-[#E8E2E0] shadow-xs shrink-0">
              {(['hand', 'foot', 'split'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    triggerTactile(6);
                    onChangeCanvasMode(mode);
                  }}
                  className={`px-2.5 lg:px-3 py-1 lg:py-1.5 rounded-lg text-[11px] lg:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    compactPreview ? 'min-h-[30px] lg:min-h-[36px]' : 'min-h-[36px]'
                  } ${
                    state.activeCanvas === mode
                      ? 'bg-[#8C3B4D] text-white'
                      : 'text-[#6B5E5B] hover:text-[#1E1818]'
                  }`}
                >
                  {mode === 'hand' ? t.handCanvas : mode === 'foot' ? t.footCanvas : t.splitCanvas}
                </button>
              ))}
            </div>
          )}

          {onChangeBackgroundMode && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/85 backdrop-blur-md border border-[#E8E2E0] shadow-xs shrink-0">
              <button
                type="button"
                onClick={() => {
                  triggerTactile(6);
                  onChangeBackgroundMode('studio');
                }}
                className={`px-2.5 lg:px-3 py-1 lg:py-1.5 rounded-lg text-[11px] lg:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  compactPreview ? 'min-h-[30px] lg:min-h-[36px]' : 'min-h-[36px]'
                } ${
                  bgMode === 'studio'
                    ? 'bg-[#1E1818] text-white'
                    : 'text-[#6B5E5B] hover:text-[#1E1818]'
                }`}
              >
                {t.customPhoto.studioModel}
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerTactile(6);
                  onChangeBackgroundMode('custom_photo');
                }}
                className={`px-2.5 lg:px-3 py-1 lg:py-1.5 rounded-lg text-[11px] lg:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  compactPreview ? 'min-h-[30px] lg:min-h-[36px]' : 'min-h-[36px]'
                } ${
                  bgMode === 'custom_photo'
                    ? 'bg-[#1E1818] text-white'
                    : 'text-[#6B5E5B] hover:text-[#1E1818]'
                }`}
              >
                {t.customPhoto.myPhoto}
              </button>
              {onOpenCustomPhotoModal && (
                <button
                  type="button"
                  onClick={() => {
                    triggerTactile(6);
                    onOpenCustomPhotoModal(activePhotoTarget);
                  }}
                  title={t.customPhoto.uploadOrEdit}
                  aria-label={t.customPhoto.uploadOrEdit}
                  className={`inline-flex items-center justify-center rounded-lg px-2 py-1 text-[#8C3B4D] hover:bg-[#8C3B4D]/10 transition-colors whitespace-nowrap shrink-0 ${
                    compactPreview ? 'min-h-[30px] lg:min-h-[36px]' : 'min-h-[36px]'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Active Canvas Viewport */}
      <div
        className={`w-full flex-1 flex items-center justify-center ${
          state.activeCanvas === 'split' ? 'grid grid-cols-2 gap-2.5 sm:gap-4 items-center' : ''
        }`}
      >
        {(state.activeCanvas === 'hand' || state.activeCanvas === 'split') && renderHand()}
        {(state.activeCanvas === 'foot' || state.activeCanvas === 'split') && renderFoot()}
      </div>
    </div>
  );
};
