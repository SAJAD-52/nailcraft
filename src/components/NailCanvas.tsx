import React, { useId } from 'react';
import {
  FingerId,
  NailDesign,
  NailLength,
  NailShape,
  SkinTone,
  StudioState,
  ToeId,
} from '../types/studio';
import { SKIN_TONES } from '../data/catalog';
import { TranslationDict } from '../i18n/translations';
import { triggerTactile } from '../utils/haptics';

interface NailCanvasProps {
  state: StudioState;
  onSelectFinger: (finger: FingerId | 'all') => void;
  onSelectToe: (toe: ToeId | 'all') => void;
  onChangeCanvasMode?: (mode: 'hand' | 'foot' | 'split') => void;
  t: TranslationDict;
}

const LENGTH_SCALE: Record<NailLength, number> = {
  short: 0.76,
  medium: 1.0,
  long: 1.28,
  xl: 1.54,
};

function getNailPath(shape: NailShape, w: number, baseH: number, length: NailLength): { path: string; totalH: number } {
  const hw = w / 2;
  const scale = LENGTH_SCALE[length];
  const tipH = baseH * scale;
  const cuticleY = baseH * 0.45;
  const tipY = cuticleY - tipH;

  // Base curve at cuticle (bottom of nail plate)
  const baseArc = `M ${-hw},${cuticleY * 0.65} C ${-hw},${cuticleY * 1.1} ${hw},${cuticleY * 1.1} ${hw},${cuticleY * 0.65}`;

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
        path: `${baseArc} L ${hw * 0.92},${tipY + tipH * 0.55} Q ${hw * 0.45},${tipY + tipH * 0.16} 0,${tipY - tipH * 0.06} Q ${-hw * 0.45},${tipY + tipH * 0.16} ${-hw * 0.92},${tipY + tipH * 0.55} Z`,
      };
    }
    case 'coffin': {
      const tipW = hw * 0.52;
      return {
        totalH: tipH,
        path: `${baseArc} L ${hw * 0.94},${tipY + tipH * 0.38} L ${tipW},${tipY + 2} Q 0,${tipY} ${-tipW},${tipY + 2} L ${-hw * 0.94},${tipY + tipH * 0.38} Z`,
      };
    }
    case 'square': {
      const r = 3.5;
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

interface SingleNailProps {
  idPrefix: string;
  design: NailDesign;
  shape: NailShape;
  length: NailLength;
  width: number;
  baseHeight: number;
  isSelected: boolean;
  skin: SkinTone;
  onClick: () => void;
  label: string;
}

const SingleNailPlate: React.FC<SingleNailProps> = ({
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
  const cuticleY = baseHeight * 0.45;
  const tipY = cuticleY - totalH;
  const hw = width / 2;

  const clipId = `${idPrefix}-clip`;
  const ombreId = `${idPrefix}-ombre`;
  const chromeId = `${idPrefix}-chrome`;
  const glossId = `${idPrefix}-gloss`;

  const tipDepthRatio = (design.frenchWidth / 100) * 0.85;
  const tipBandY = tipY + totalH * tipDepthRatio;
  const stopPct = Math.min(90, Math.max(10, design.ombreRatio));

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        triggerTactile(8);
        onClick();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className="cursor-pointer focus:outline-none group"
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

        <linearGradient id={chromeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.78 * (design.chromeIntensity / 100)} />
          <stop offset="38%" stopColor="#F5DCE6" stopOpacity={0.22 * (design.chromeIntensity / 100)} />
          <stop offset="68%" stopColor="#FFF7EB" stopOpacity={0.58 * (design.chromeIntensity / 100)} />
          <stop offset="100%" stopColor="#D6DCE8" stopOpacity={0.28 * (design.chromeIntensity / 100)} />
        </linearGradient>

        <linearGradient id={glossId} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Selection aura around nail plate */}
      {isSelected && (
        <path
          d={path}
          fill="none"
          stroke="#8C3B4D"
          strokeWidth="3.2"
          strokeOpacity="0.85"
          transform="scale(1.09)"
          style={{ transformOrigin: '0px 0px' }}
        />
      )}

      {/* Subtle nail shadow on finger bed */}
      <path d={path} fill={skin.shadow} opacity="0.35" transform="translate(0, 1.5)" />

      {/* Main clipped nail layers */}
      <g clipPath={`url(#${clipId})`}>
        {/* 1. Base coat or Ombre gradient */}
        <rect
          x={-hw - 4}
          y={tipY - 12}
          width={width + 8}
          height={totalH + 34}
          fill={design.ombreEnabled ? `url(#${ombreId})` : design.color}
        />

        {/* 2. Subtle natural sidewall depth */}
        <rect
          x={-hw}
          y={tipY - 10}
          width={width * 0.16}
          height={totalH + 30}
          fill="#000000"
          opacity="0.06"
        />
        <rect
          x={hw - width * 0.16}
          y={tipY - 10}
          width={width * 0.16}
          height={totalH + 30}
          fill="#000000"
          opacity="0.06"
        />

        {/* 3. French Tip Architecture */}
        {design.frenchStyle === 'classic' && (
          <path
            d={`M ${-hw - 2},${tipY - 8} L ${hw + 2},${tipY - 8} L ${hw + 2},${tipBandY + 5} Q 0,${tipBandY - 8} ${-hw - 2},${tipBandY + 5} Z`}
            fill={design.frenchColor}
          />
        )}

        {design.frenchStyle === 'micro' && (
          <path
            d={`M ${-hw - 2},${tipY - 8} L ${hw + 2},${tipY - 8} L ${hw + 2},${tipY + totalH * 0.13 + 3} Q 0,${tipY + totalH * 0.08} ${-hw - 2},${tipY + totalH * 0.13 + 3} Z`}
            fill={design.frenchColor}
          />
        )}

        {design.frenchStyle === 'deep_v' && (
          <path
            d={`M ${-hw - 2},${tipY - 8} L ${hw + 2},${tipY - 8} L ${hw + 2},${tipBandY + 12} L 0,${tipY + totalH * 0.12} L ${-hw - 2},${tipBandY + 12} Z`}
            fill={design.frenchColor}
          />
        )}

        {design.frenchStyle === 'double' && (
          <>
            <path
              d={`M ${-hw - 2},${tipY - 8} L ${hw + 2},${tipY - 8} L ${hw + 2},${tipY + totalH * 0.14 + 3} Q 0,${tipY + totalH * 0.08} ${-hw - 2},${tipY + totalH * 0.14 + 3} Z`}
              fill={design.frenchColor}
            />
            <path
              d={`M ${-hw - 2},${tipBandY + 4} Q 0,${tipBandY - 6} ${hw + 2},${tipBandY + 4}`}
              fill="none"
              stroke={design.frenchColor}
              strokeWidth="2.4"
            />
          </>
        )}

        {/* 4. Finish Layers */}
        {design.finish === 'chrome' && (
          <rect
            x={-hw - 2}
            y={tipY - 8}
            width={width + 4}
            height={totalH + 28}
            fill={`url(#${chromeId})`}
          />
        )}

        {design.finish === 'glitter' && (
          <g opacity={0.35 + (design.glitterDensity / 100) * 0.65}>
            {[
              [-0.28, 0.18, 1.4],
              [0.14, 0.25, 1.1],
              [-0.1, 0.42, 1.6],
              [0.26, 0.55, 1.2],
              [-0.24, 0.68, 1.3],
              [0.05, 0.78, 1.5],
              [0.3, 0.36, 0.9],
              [-0.32, 0.5, 1.0],
              [0.18, 0.66, 1.4],
              [-0.04, 0.12, 1.1],
              [0.22, 0.85, 1.0],
              [-0.18, 0.86, 1.2],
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
            y={tipY - 8}
            width={width + 4}
            height={totalH + 28}
            fill="#FFFFFF"
            opacity="0.06"
          />
        ) : (
          /* High-gloss specular reflection arc */
          <path
            d={`M ${-hw * 0.58},${tipY + totalH * 0.12} C ${-hw * 0.64},${tipY + totalH * 0.42} ${-hw * 0.6},${tipY + totalH * 0.75} ${-hw * 0.36},${cuticleY * 0.62} L ${-hw * 0.15},${cuticleY * 0.62} C ${-hw * 0.32},${tipY + totalH * 0.65} ${-hw * 0.34},${tipY + totalH * 0.35} ${-hw * 0.3},${tipY + totalH * 0.12} Z`}
            fill={`url(#${glossId})`}
          />
        )}
      </g>

      {/* Hairline cuticle & rim border */}
      <path d={path} fill="none" stroke={skin.creases} strokeWidth="0.9" strokeOpacity="0.6" />
    </g>
  );
};

export const NailCanvas: React.FC<NailCanvasProps> = ({
  state,
  onSelectFinger,
  onSelectToe,
  onChangeCanvasMode,
  t,
}) => {
  const uid = useId().replace(/:/g, '');
  const skin = SKIN_TONES.find((s) => s.id === state.skinToneId) || SKIN_TONES[1];

  const fingerOrder: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
  const toeOrder: ToeId[] = ['big', 'second', 'middle', 'fourth', 'pinky'];

  const renderHand = () => (
    <div className="relative flex flex-col items-center justify-center w-full">
      <svg
        viewBox="0 0 380 430"
        className="w-full max-w-[360px] lg:max-w-[400px] h-auto select-none drop-shadow-[0_18px_32px_rgba(30,24,24,0.10)]"
        onClick={() => onSelectFinger('all')}
      >
        <defs>
          <linearGradient id={`${uid}-skin`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={skin.highlight} />
            <stop offset="55%" stopColor={skin.base} />
            <stop offset="100%" stopColor={skin.shadow} />
          </linearGradient>
          <linearGradient id={`${uid}-finger`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={skin.shadow} />
            <stop offset="32%" stopColor={skin.highlight} />
            <stop offset="72%" stopColor={skin.base} />
            <stop offset="100%" stopColor={skin.shadow} />
          </linearGradient>
        </defs>

        {/* Soft Studio Halo Backdrop */}
        <ellipse cx="195" cy="245" rx="145" ry="155" fill="#F1E6E3" opacity="0.5" />

        {/* Wrist & Palm Silhouette */}
        <path
          d="M 122,428 L 124,330 C 118,300 94,264 88,242 C 80,214 96,204 114,218 L 130,235 L 134,195 L 280,195 L 284,252 C 284,296 268,332 254,362 L 254,428 Z"
          fill={`url(#${uid}-skin)`}
        />

        {/* Pinky Finger */}
        <g transform="translate(274, 152) rotate(6)">
          <rect x="-15" y="0" width="30" height="128" rx="15" fill={`url(#${uid}-finger)`} />
          <path d="M -9,42 Q 0,45 9,42" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.45" />
          <path d="M -10,82 Q 0,85 10,82" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.35" />
          <g transform="translate(0, 14)">
            <SingleNailPlate
              idPrefix={`${uid}-pinky`}
              design={state.nails.pinky}
              shape={state.shape}
              length={state.length}
              width={21}
              baseHeight={27}
              isSelected={state.selectedFinger === 'pinky'}
              skin={skin}
              onClick={() => onSelectFinger('pinky')}
              label={t.fingers.pinky}
            />
          </g>
        </g>

        {/* Ring Finger */}
        <g transform="translate(230, 108) rotate(2.5)">
          <rect x="-17" y="0" width="34" height="162" rx="17" fill={`url(#${uid}-finger)`} />
          <path d="M -10,48 Q 0,51 10,48" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.45" />
          <path d="M -11,94 Q 0,97 11,94" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.35" />
          <g transform="translate(0, 15)">
            <SingleNailPlate
              idPrefix={`${uid}-ring`}
              design={state.nails.ring}
              shape={state.shape}
              length={state.length}
              width={24}
              baseHeight={31}
              isSelected={state.selectedFinger === 'ring'}
              skin={skin}
              onClick={() => onSelectFinger('ring')}
              label={t.fingers.ring}
            />
          </g>
        </g>

        {/* Middle Finger */}
        <g transform="translate(184, 88)">
          <rect x="-18" y="0" width="36" height="176" rx="18" fill={`url(#${uid}-finger)`} />
          <path d="M -11,50 Q 0,53 11,50" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.45" />
          <path d="M -12,100 Q 0,103 12,100" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.35" />
          <g transform="translate(0, 15)">
            <SingleNailPlate
              idPrefix={`${uid}-middle`}
              design={state.nails.middle}
              shape={state.shape}
              length={state.length}
              width={26}
              baseHeight={33}
              isSelected={state.selectedFinger === 'middle'}
              skin={skin}
              onClick={() => onSelectFinger('middle')}
              label={t.fingers.middle}
            />
          </g>
        </g>

        {/* Index Finger */}
        <g transform="translate(138, 114) rotate(-3)">
          <rect x="-17" y="0" width="34" height="156" rx="17" fill={`url(#${uid}-finger)`} />
          <path d="M -10,46 Q 0,49 10,46" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.45" />
          <path d="M -11,92 Q 0,95 11,92" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.35" />
          <g transform="translate(0, 15)">
            <SingleNailPlate
              idPrefix={`${uid}-index`}
              design={state.nails.index}
              shape={state.shape}
              length={state.length}
              width={24}
              baseHeight={31}
              isSelected={state.selectedFinger === 'index'}
              skin={skin}
              onClick={() => onSelectFinger('index')}
              label={t.fingers.index}
            />
          </g>
        </g>

        {/* Thumb */}
        <g transform="translate(92, 224) rotate(-26)">
          <rect x="-19" y="0" width="38" height="114" rx="19" fill={`url(#${uid}-finger)`} />
          <path d="M -11,42 Q 0,45 11,42" stroke={skin.creases} strokeWidth="1" fill="none" opacity="0.45" />
          <g transform="translate(0, 15)">
            <SingleNailPlate
              idPrefix={`${uid}-thumb`}
              design={state.nails.thumb}
              shape={state.shape}
              length={state.length}
              width={28}
              baseHeight={31}
              isSelected={state.selectedFinger === 'thumb'}
              skin={skin}
              onClick={() => onSelectFinger('thumb')}
              label={t.fingers.thumb}
            />
          </g>
        </g>

        {/* Soft knuckle contour shading */}
        <path
          d="M 134,252 Q 186,246 266,260"
          stroke={skin.creases}
          strokeWidth="1.2"
          fill="none"
          opacity="0.22"
        />
      </svg>

      {/* Finger Selector Strip */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            triggerTactile(6);
            onSelectFinger('all');
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
            state.selectedFinger === 'all'
              ? 'bg-[#8C3B4D] text-white'
              : 'bg-white/80 text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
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
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
              state.selectedFinger === fid
                ? 'bg-[#8C3B4D] text-white'
                : 'bg-white/80 text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
            }`}
          >
            {t.fingers[fid]}
          </button>
        ))}
      </div>
    </div>
  );

  const renderFoot = () => (
    <div className="relative flex flex-col items-center justify-center w-full">
      <svg
        viewBox="0 0 320 390"
        className="w-full max-w-[290px] lg:max-w-[330px] h-auto select-none drop-shadow-[0_18px_32px_rgba(30,24,24,0.10)]"
        onClick={() => onSelectToe('all')}
      >
        <defs>
          <linearGradient id={`${uid}-foot-skin`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={skin.highlight} />
            <stop offset="60%" stopColor={skin.base} />
            <stop offset="100%" stopColor={skin.shadow} />
          </linearGradient>
        </defs>

        <ellipse cx="160" cy="220" rx="125" ry="140" fill="#F1E6E3" opacity="0.45" />

        {/* Foot body */}
        <path
          d="M 86,388 L 78,248 C 72,190 80,148 106,136 L 222,148 C 244,164 248,208 232,268 L 210,388 Z"
          fill={`url(#${uid}-foot-skin)`}
        />

        {/* Big Toe */}
        <g transform="translate(104, 98) rotate(-3)">
          <rect x="-24" y="0" width="48" height="72" rx="22" fill={`url(#${uid}-foot-skin)`} />
          <g transform="translate(0, 20)">
            <SingleNailPlate
              idPrefix={`${uid}-toe-big`}
              design={state.toes.big}
              shape="squoval"
              length="short"
              width={34}
              baseHeight={26}
              isSelected={state.selectedToe === 'big'}
              skin={skin}
              onClick={() => onSelectToe('big')}
              label={t.toes.big}
            />
          </g>
        </g>

        {/* 2nd Toe */}
        <g transform="translate(148, 102)">
          <rect x="-14" y="0" width="28" height="64" rx="14" fill={`url(#${uid}-foot-skin)`} />
          <g transform="translate(0, 17)">
            <SingleNailPlate
              idPrefix={`${uid}-toe-second`}
              design={state.toes.second}
              shape="squoval"
              length="short"
              width={18}
              baseHeight={19}
              isSelected={state.selectedToe === 'second'}
              skin={skin}
              onClick={() => onSelectToe('second')}
              label={t.toes.second}
            />
          </g>
        </g>

        {/* 3rd Toe */}
        <g transform="translate(180, 114) rotate(2)">
          <rect x="-12.5" y="0" width="25" height="58" rx="12.5" fill={`url(#${uid}-foot-skin)`} />
          <g transform="translate(0, 15)">
            <SingleNailPlate
              idPrefix={`${uid}-toe-middle`}
              design={state.toes.middle}
              shape="squoval"
              length="short"
              width={16}
              baseHeight={17}
              isSelected={state.selectedToe === 'middle'}
              skin={skin}
              onClick={() => onSelectToe('middle')}
              label={t.toes.middle}
            />
          </g>
        </g>

        {/* 4th Toe */}
        <g transform="translate(208, 128) rotate(5)">
          <rect x="-11" y="0" width="22" height="52" rx="11" fill={`url(#${uid}-foot-skin)`} />
          <g transform="translate(0, 14)">
            <SingleNailPlate
              idPrefix={`${uid}-toe-fourth`}
              design={state.toes.fourth}
              shape="squoval"
              length="short"
              width={14}
              baseHeight={15}
              isSelected={state.selectedToe === 'fourth'}
              skin={skin}
              onClick={() => onSelectToe('fourth')}
              label={t.toes.fourth}
            />
          </g>
        </g>

        {/* Pinky Toe */}
        <g transform="translate(232, 148) rotate(9)">
          <rect x="-9.5" y="0" width="19" height="44" rx="9.5" fill={`url(#${uid}-foot-skin)`} />
          <g transform="translate(0, 13)">
            <SingleNailPlate
              idPrefix={`${uid}-toe-pinky`}
              design={state.toes.pinky}
              shape="oval"
              length="short"
              width={11}
              baseHeight={12}
              isSelected={state.selectedToe === 'pinky'}
              skin={skin}
              onClick={() => onSelectToe('pinky')}
              label={t.toes.pinky}
            />
          </g>
        </g>
      </svg>

      {/* Toe Selector Strip */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            triggerTactile(6);
            onSelectToe('all');
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
            state.selectedToe === 'all'
              ? 'bg-[#8C3B4D] text-white'
              : 'bg-white/80 text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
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
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
              state.selectedToe === tid
                ? 'bg-[#8C3B4D] text-white'
                : 'bg-white/80 text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
            }`}
          >
            {t.toes[tid]}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative flex flex-col items-center justify-between w-full h-full">
      {/* Canvas View Switcher */}
      {onChangeCanvasMode && (
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white/85 backdrop-blur-md border border-[#E8E2E0] shadow-xs mb-2">
          {(['hand', 'foot', 'split'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                triggerTactile(6);
                onChangeCanvasMode(mode);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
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

      {/* Active Canvas Viewport */}
      <div
        className={`w-full flex-1 flex items-center justify-center ${
          state.activeCanvas === 'split' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 items-center' : ''
        }`}
      >
        {(state.activeCanvas === 'hand' || state.activeCanvas === 'split') && renderHand()}
        {(state.activeCanvas === 'foot' || state.activeCanvas === 'split') && renderFoot()}
      </div>
    </div>
  );
};
