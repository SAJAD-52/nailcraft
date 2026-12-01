import React, { useId, useRef, useState } from 'react';
import { BookmarkPlus, Camera, Crown, Download, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  LENS_SHADE_CATALOG,
  SUNGLASSES_MATERIAL_STYLES,
  SUNGLASSES_TINT_COLORS,
} from '../../data/beautyCatalogs';
import { SKIN_TONES } from '../../data/catalog';
import { BeautyCopy } from '../../i18n/beautyTranslations';
import { exportBeautyTechCardPng } from '../../services/beautyVaultService';
import { track } from '../../services/track';
import {
  CroppedPhotoMap,
  CroppedZoneKey,
  EyeState,
  SunglassesLensTint,
  SunglassesMaterial,
  SunglassesShape,
} from '../../types/studio';

interface EyeStudioProps {
  state: EyeState;
  brandName: string;
  skinToneId: string;
  croppedPhotos: CroppedPhotoMap;
  isPro: boolean;
  copy: BeautyCopy;
  onChange: (next: EyeState) => void;
  onOpenCroppedPhoto: (zone: CroppedZoneKey) => void;
  onRemoveCroppedPhoto: (zone: CroppedZoneKey) => void;
  onSaveLook: () => void;
  onRequirePro: () => void;
}

export const EyeStudio: React.FC<EyeStudioProps> = ({
  state,
  brandName,
  skinToneId,
  croppedPhotos,
  isPro,
  copy,
  onChange,
  onOpenCroppedPhoto,
  onRemoveCroppedPhoto,
  onSaveLook,
  onRequirePro,
}) => {
  const uid = useId().replace(/:/g, '');
  const [usePhotoBg, setUsePhotoBg] = useState<'studio' | 'photo'>('studio');
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const skin = SKIN_TONES.find((s) => s.id === skinToneId) || SKIN_TONES[1];
  const eyePhoto = croppedPhotos.eyes;
  const hasPhoto = usePhotoBg === 'photo' && Boolean(eyePhoto);

  const lensCatalogEntry = LENS_SHADE_CATALOG.find((l) => l.id === state.lensShadeId) || LENS_SHADE_CATALOG[0];
  const matStyle = SUNGLASSES_MATERIAL_STYLES[state.sunglassesMaterial];
  const tintStyle = SUNGLASSES_TINT_COLORS[state.sunglassesTint];

  const handleExportCard = () => {
    track('ExportClicked', { feature: isPro ? 'eyes_card_hd' : 'eyes_card_preview' });
    exportBeautyTechCardPng({
      brandName,
      cardTitle: copy.eyes.title,
      subtitle:
        state.activeTab === 'lenses'
          ? `${copy.eyes.tabLenses} · ${copy.eyes.lenses[lensCatalogEntry.id]}`
          : `${copy.eyes.tabSunglasses} · ${copy.eyes.frameShapes[state.sunglassesShape]}`,
      swatches: [
        { label: copy.eyes.lenses[lensCatalogEntry.id], hex: state.lensHex },
        { label: copy.eyes.frameMaterials[state.sunglassesMaterial], hex: matStyle.fill },
        { label: copy.eyes.lensTints[state.sunglassesTint], hex: tintStyle.top },
      ],
      rows: [
        { label: copy.eyes.lensShadeLabel, value: `${copy.eyes.lenses[lensCatalogEntry.id]} (${state.lensOpacity}%)` },
        { label: copy.eyes.frameShapeLabel, value: copy.eyes.frameShapes[state.sunglassesShape] },
        { label: copy.eyes.frameMaterialLabel, value: copy.eyes.frameMaterials[state.sunglassesMaterial] },
        { label: copy.eyes.lensTintLabel, value: `${copy.eyes.lensTints[state.sunglassesTint]} (${state.sunglassesTintOpacity}%)` },
      ],
      footerNote: `${brandName} · ${copy.privacyBadge}`,
      fileName: `eyes-shades-${state.activeTab}.png`,
      watermarked: !isPro,
    });
    if (!isPro) {
      onRequirePro();
    }
  };

  const renderSunglassesPaths = (shape: SunglassesShape): { left: string; right: string; bridge: string } => {
    switch (shape) {
      case 'cat_eye':
        return {
          left: 'M 42 184 Q 76 168 134 186 Q 134 228 96 232 Q 52 228 42 184 Z',
          right: 'M 258 184 Q 224 168 166 186 Q 166 228 204 232 Q 248 228 258 184 Z',
          bridge: 'M 134 190 Q 150 183 166 190',
        };
      case 'oversized':
        return {
          left: 'M 48 176 Q 92 164 138 180 L 135 236 Q 90 248 52 232 Z',
          right: 'M 252 176 Q 208 164 162 180 L 165 236 Q 210 248 248 232 Z',
          bridge: 'M 136 186 Q 150 179 164 186',
        };
      case 'aviator':
        return {
          left: 'M 52 180 Q 95 174 136 184 Q 134 238 92 238 Q 52 232 52 180 Z',
          right: 'M 248 180 Q 205 174 164 184 Q 166 238 208 238 Q 248 232 248 180 Z',
          bridge: 'M 134 186 Q 150 182 166 186 M 126 177 L 174 177',
        };
      case 'rectangular':
        return {
          left: 'M 50 186 L 136 186 L 134 224 L 54 224 Z',
          right: 'M 164 186 L 250 186 L 246 224 L 166 224 Z',
          bridge: 'M 136 192 Q 150 186 164 192',
        };
      case 'round':
        return {
          left: 'M 94 176 A 36 36 0 1 1 93.9 176 Z',
          right: 'M 206 176 A 36 36 0 1 1 205.9 176 Z',
          bridge: 'M 130 198 Q 150 189 170 198',
        };
      case 'wayfarer':
      default:
        return {
          left: 'M 48 182 L 138 184 Q 134 228 96 232 Q 56 228 48 182 Z',
          right: 'M 252 182 L 162 184 Q 166 228 204 232 Q 244 228 252 182 Z',
          bridge: 'M 137 188 Q 150 184 163 188',
        };
    }
  };

  const renderLensesCanvas = () => {
    const blendOpacity = state.lensOpacity / 100;
    return (
      <div className="relative w-full max-w-[260px] sm:max-w-[340px] aspect-[3/4] rounded-2xl lg:rounded-3xl overflow-hidden bg-[#F4ECE7] border border-[#E5DDDB] shadow-[0_14px_32px_rgba(30,24,24,0.10)] select-none">
        {hasPhoto && eyePhoto ? (
          <img
            src={eyePhoto}
            alt={copy.eyes.tabLenses}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : null}

        <svg viewBox="0 0 300 400" className="relative z-10 w-full h-full">
          <defs>
            <radialGradient id={`${uid}-skin`} cx="50%" cy="48%" r="65%">
              <stop offset="0%" stopColor={skin.highlight} />
              <stop offset="70%" stopColor={skin.base} />
              <stop offset="100%" stopColor={skin.shadow} />
            </radialGradient>
            <radialGradient id={`${uid}-iris-lens`} cx="50%" cy="50%" r="50%">
              <stop offset="22%" stopColor="#141111" />
              <stop offset="32%" stopColor={state.lensHex} />
              <stop offset="78%" stopColor={lensCatalogEntry.ring} />
              <stop offset="100%" stopColor="#1A1514" />
            </radialGradient>
            <clipPath id={`${uid}-eye-clip`}>
              <path d="M 46 212 Q 150 132 254 212 Q 150 282 46 212 Z" />
            </clipPath>
          </defs>

          {!hasPhoto && (
            <g>
              <rect width="300" height="400" fill={`url(#${uid}-skin)`} />
              {/* Sculpted Eyebrow Arch (Single Cropped Eye Zone) */}
              <path
                d="M 42 132 Q 145 92 256 122 Q 202 114 146 116 Q 90 118 42 132 Z"
                fill="#33231D"
                opacity={0.85}
              />
              {/* Soft Eyelid Crease */}
              <path d="M 52 178 Q 150 118 248 176" fill="none" stroke={skin.shadow} strokeWidth={2.5} opacity={0.65} />

              {/* Sclera */}
              <path d="M 46 212 Q 150 132 254 212 Q 150 282 46 212 Z" fill="#FAF8F7" />

              {/* Natural Iris Base + Colored Lens Overlay */}
              <g clipPath={`url(#${uid}-eye-clip)`}>
                <circle cx={150} cy={208} r={46} fill={state.naturalIrisHex} />
                <circle cx={150} cy={208} r={46} fill={`url(#${uid}-iris-lens)`} opacity={blendOpacity} />
                {/* Iris Striations */}
                <g stroke="rgba(255,255,255,0.22)" strokeWidth={1.1}>
                  {Array.from({ length: 18 }).map((_, idx) => {
                    const ang = (idx * 20 * Math.PI) / 180;
                    return (
                      <line
                        key={idx}
                        x1={150 + Math.cos(ang) * 18}
                        y1={208 + Math.sin(ang) * 18}
                        x2={150 + Math.cos(ang) * 42}
                        y2={208 + Math.sin(ang) * 42}
                      />
                    );
                  })}
                </g>
                <circle cx={150} cy={208} r={16} fill="#0F0D0D" />
                <circle cx={136} cy={193} r={6.5} fill="#FFFFFF" opacity={0.85} />
                <circle cx={166} cy={218} r={2.5} fill="#FFFFFF" opacity={0.55} />
              </g>

              {/* Upper Lash Line */}
              <path
                d="M 44 212 Q 150 130 256 212"
                fill="none"
                stroke="#1E1818"
                strokeWidth={5.2}
                strokeLinecap="round"
              />
              {/* Lower Waterline */}
              <path d="M 50 215 Q 150 280 250 215" fill="none" stroke={skin.shadow} strokeWidth={2} opacity={0.7} />
            </g>
          )}

          {hasPhoto && (
            <g opacity={blendOpacity}>
              <circle cx={150} cy={202} r={28} fill={`url(#${uid}-iris-lens)`} style={{ mixBlendMode: 'color' }} />
              <circle cx={150} cy={202} r={9} fill="#0E0C0C" opacity={0.7} />
            </g>
          )}
        </svg>
      </div>
    );
  };

  const renderSunglassesCanvas = () => {
    const paths = renderSunglassesPaths(state.sunglassesShape);
    const tx = state.sunglassesTransform;

    return (
      <div
        onPointerDown={(e) => {
          dragRef.current = { x: e.clientX, y: e.clientY, ox: tx.offsetX, oy: tx.offsetY };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = Math.max(-70, Math.min(70, dragRef.current.ox + (e.clientX - dragRef.current.x) * 0.6));
          const dy = Math.max(-70, Math.min(70, dragRef.current.oy + (e.clientY - dragRef.current.y) * 0.6));
          onChange({ ...state, sunglassesTransform: { ...tx, offsetX: Math.round(dx), offsetY: Math.round(dy) } });
        }}
        onPointerUp={() => { dragRef.current = null; }}
        onPointerLeave={() => { dragRef.current = null; }}
        className="relative w-full max-w-[260px] sm:max-w-[340px] aspect-[3/4] rounded-2xl lg:rounded-3xl overflow-hidden bg-[#F4ECE7] border border-[#E5DDDB] shadow-[0_14px_32px_rgba(30,24,24,0.10)] select-none touch-none"
      >
        {hasPhoto && eyePhoto ? (
          <img
            src={eyePhoto}
            alt={copy.eyes.tabSunglasses}
            referrerPolicy="no-referrer"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        ) : null}

        <svg viewBox="0 0 300 400" className="relative z-10 w-full h-full">
          <defs>
            <linearGradient id={`${uid}-lens-tint`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={tintStyle.top} stopOpacity={state.sunglassesTintOpacity / 100} />
              <stop offset="100%" stopColor={tintStyle.bottom} stopOpacity={(state.sunglassesTintOpacity / 100) * 0.68} />
            </linearGradient>
            <linearGradient id={`${uid}-lens-sheen`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
              <stop offset="45%" stopColor="rgba(255,255,255,0)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.14)" />
            </linearGradient>
            <filter id={`${uid}-glasses-drop`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#1E1818" floodOpacity="0.25" />
            </filter>
          </defs>

          {!hasPhoto && (
            <g>
              <rect width="300" height="400" fill="#F2EBE6" />
              {/* Cropped Brow & Nose-Bridge Zone Only (No Full Face) */}
              <path d="M 38 68 C 38 35 262 35 262 68 L 254 316 C 242 332 195 344 150 344 C 105 344 58 332 46 316 Z" fill={skin.base} />
              <path d="M 52 148 Q 92 132 132 146" fill="none" stroke="#362620" strokeWidth={5} strokeLinecap="round" opacity={0.82} />
              <path d="M 168 146 Q 208 132 248 148" fill="none" stroke="#362620" strokeWidth={5} strokeLinecap="round" opacity={0.82} />
              {/* Subtle Eyes Underneath */}
              <ellipse cx={94} cy={204} rx={22} ry={9} fill="#FAF8F7" opacity={0.85} />
              <circle cx={94} cy={204} r={7.5} fill={state.naturalIrisHex} />
              <ellipse cx={206} cy={204} rx={22} ry={9} fill="#FAF8F7" opacity={0.85} />
              <circle cx={206} cy={204} r={7.5} fill={state.naturalIrisHex} />
              <path d="M 142 204 Q 150 264 138 282 Q 150 288 162 282" fill="none" stroke={skin.shadow} strokeWidth={2} opacity={0.55} />
            </g>
          )}

          {/* Interactive Draggable / Scalable / Tiltable Sunglasses Frame */}
          <g
            transform={`translate(${tx.offsetX * 0.45}, ${tx.offsetY * 0.45}) rotate(${tx.rotation}, 150, 204) scale(${tx.scale})`}
            style={{ transformOrigin: '150px 204px' }}
            filter={`url(#${uid}-glasses-drop)`}
          >
            {/* Bridge */}
            <path
              d={paths.bridge}
              fill="none"
              stroke={matStyle.stroke}
              strokeWidth={matStyle.rimWidth * 0.85}
              strokeLinecap="round"
            />
            {/* Temple arms */}
            <line x1="36" y1="186" x2="52" y2="186" stroke={matStyle.temple} strokeWidth={4} strokeLinecap="round" />
            <line x1="248" y1="186" x2="264" y2="186" stroke={matStyle.temple} strokeWidth={4} strokeLinecap="round" />

            {/* Left & Right Lenses */}
            <path d={paths.left} fill={`url(#${uid}-lens-tint)`} stroke={matStyle.stroke} strokeWidth={matStyle.rimWidth} strokeLinejoin="round" />
            <path d={paths.right} fill={`url(#${uid}-lens-tint)`} stroke={matStyle.stroke} strokeWidth={matStyle.rimWidth} strokeLinejoin="round" />

            {/* Subtle Glass Sheen */}
            <path d={paths.left} fill={`url(#${uid}-lens-sheen)`} pointerEvents="none" />
            <path d={paths.right} fill={`url(#${uid}-lens-sheen)`} pointerEvents="none" />
          </g>
        </svg>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] gap-6 items-start">
      {/* Stage */}
      <section className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white/95 backdrop-blur-md p-3.5 sm:p-6 flex flex-col items-center justify-between gap-3.5 sm:gap-4 min-h-0 lg:min-h-[600px]">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 text-[#5C504E]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0" />
            <span>{copy.privacyBadge}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setUsePhotoBg('studio')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                usePhotoBg === 'studio' ? 'bg-[#1E1818] text-white' : 'bg-[#FAF8F7] text-[#5C504E]'
              }`}
            >
              {copy.useStudioModelBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                if (eyePhoto && usePhotoBg === 'studio') {
                  setUsePhotoBg('photo');
                } else {
                  onOpenCroppedPhoto('eyes');
                  setUsePhotoBg('photo');
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                usePhotoBg === 'photo' ? 'bg-[#8C3B4D] text-white' : 'bg-[#FAF8F7] text-[#1E1818]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{copy.uploadCroppedBtn}</span>
            </button>
            {eyePhoto && (
              <button
                type="button"
                onClick={() => {
                  onRemoveCroppedPhoto('eyes');
                  setUsePhotoBg('studio');
                }}
                className="text-[11px] text-[#6B5E5B] hover:text-[#8C3B4D] px-1.5"
              >
                {copy.removePhotoBtn}
              </button>
            )}
          </div>
        </div>

        {state.activeTab === 'lenses' ? renderLensesCanvas() : renderSunglassesCanvas()}

        {/* Bottom Studio Actions */}
        <div className="w-full pt-3 border-t border-[#E5DDDB] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#5C504E]">
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/15"
              style={{
                backgroundColor: state.activeTab === 'lenses' ? state.lensHex : matStyle.fill,
              }}
            />
            <span className="font-medium text-[#1E1818]">
              {state.activeTab === 'lenses'
                ? copy.eyes.lenses[lensCatalogEntry.id]
                : `${copy.eyes.frameShapes[state.sunglassesShape]} · ${copy.eyes.frameMaterials[state.sunglassesMaterial]}`}
            </span>
          </div>

          <div className="w-full sm:w-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSaveLook}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFD5D2] bg-white px-3 py-2 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] whitespace-nowrap min-h-[38px]"
            >
              <BookmarkPlus className="w-3.5 h-3.5 text-[#8C3B4D]" />
              <span>{copy.saveToLookbookBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCard}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8C3B4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#752E3E] whitespace-nowrap min-h-[38px]"
            >
              {isPro ? <Download className="w-3.5 h-3.5" /> : <Crown className="w-3.5 h-3.5 text-[#E3C58E]" />}
              <span>{copy.exportTechCardBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Right Control Inspector */}
      <aside className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white/95 backdrop-blur-md p-4 sm:p-6 space-y-5">
        <div className="pb-4 border-b border-[#E5DDDB]">
          <h2 className="font-display text-2xl text-[#1E1818]">{copy.eyes.title}</h2>
          <p className="text-xs text-[#6B5E5B] mt-1 leading-relaxed">{copy.eyes.subtitle}</p>
        </div>

        {/* Tab A / Tab B Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FAF8F7] border border-[#E5DDDB]">
          {(['lenses', 'sunglasses'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onChange({ ...state, activeTab: tab })}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                state.activeTab === tab ? 'bg-[#8C3B4D] text-white' : 'text-[#5C504E] hover:text-[#1E1818]'
              }`}
            >
              {tab === 'lenses' ? copy.eyes.tabLenses : copy.eyes.tabSunglasses}
            </button>
          ))}
        </div>

        {state.activeTab === 'lenses' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.eyes.lensShadeLabel}</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {LENS_SHADE_CATALOG.map((lens) => (
                  <button
                    key={lens.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...state,
                        lensShadeId: lens.id,
                        lensShadeName: copy.eyes.lenses[lens.id],
                        lensHex: lens.hex,
                      })
                    }
                    className={`flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-start transition-colors ${
                      state.lensShadeId === lens.id
                        ? 'border-[#8C3B4D] bg-[#8C3B4D]/8'
                        : 'border-[#E5DDDB] bg-white hover:border-[#8C3B4D]/40'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border-2"
                      style={{ backgroundColor: lens.hex, borderColor: lens.ring }}
                    />
                    <span className="text-[11px] font-semibold text-[#1E1818] truncate w-full">
                      {copy.eyes.lenses[lens.id]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1 text-xs pt-2 border-t border-[#E5DDDB]">
              <div className="flex justify-between text-[#1E1818] font-medium">
                <span>{copy.eyes.lensOpacityLabel}</span>
                <span className="font-mono-num tabular-nums">{state.lensOpacity}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={95}
                step={2}
                value={state.lensOpacity}
                onChange={(e) => onChange({ ...state, lensOpacity: Number(e.target.value) })}
                className="w-full studio-range"
              />
            </label>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-medium text-[#5C504E]">{copy.eyes.naturalIrisLabel}</span>
              <input
                type="color"
                value={state.naturalIrisHex}
                onChange={(e) => onChange({ ...state, naturalIrisHex: e.target.value.toUpperCase() })}
                className="w-7 h-7 rounded-lg border border-[#E5DDDB] cursor-pointer"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Frame Shapes */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.eyes.frameShapeLabel}</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {(['cat_eye', 'oversized', 'aviator', 'rectangular', 'round', 'wayfarer'] as SunglassesShape[]).map(
                  (shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => onChange({ ...state, sunglassesShape: shape })}
                      className={`rounded-xl px-2 py-2 text-[11px] font-medium border truncate min-h-[38px] ${
                        state.sunglassesShape === shape
                          ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                          : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                      }`}
                    >
                      {copy.eyes.frameShapes[shape]}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Frame Material */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.eyes.frameMaterialLabel}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['black', 'tortoiseshell', 'gold_wire', 'silver'] as SunglassesMaterial[]).map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => onChange({ ...state, sunglassesMaterial: mat })}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium border whitespace-nowrap min-h-[38px] ${
                      state.sunglassesMaterial === mat
                        ? 'bg-[#1E1818] text-white border-[#1E1818]'
                        : 'bg-white text-[#1E1818] border-[#E5DDDB]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: SUNGLASSES_MATERIAL_STYLES[mat].fill }}
                    />
                    <span className="truncate">{copy.eyes.frameMaterials[mat]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Lens Tints */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.eyes.lensTintLabel}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['gradient_brown', 'smoke_grey', 'rose', 'emerald'] as SunglassesLensTint[]).map((tint) => (
                  <button
                    key={tint}
                    type="button"
                    onClick={() => onChange({ ...state, sunglassesTint: tint })}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium border whitespace-nowrap min-h-[38px] ${
                      state.sunglassesTint === tint
                        ? 'border-[#8C3B4D] bg-[#8C3B4D]/8 text-[#1E1818]'
                        : 'border-[#E5DDDB] bg-white text-[#5C504E]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{
                        background: `linear-gradient(180deg, ${SUNGLASSES_TINT_COLORS[tint].top}, ${SUNGLASSES_TINT_COLORS[tint].bottom})`,
                      }}
                    />
                    <span className="truncate">{copy.eyes.lensTints[tint]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tint Opacity & Drag/Scale/Tilt */}
            <div className="space-y-3 pt-2 border-t border-[#E5DDDB] text-xs">
              <p className="text-[11px] text-[#6B5E5B]">{copy.eyes.dragHint}</p>
              <label className="block space-y-1">
                <div className="flex justify-between text-[#1E1818] font-medium">
                  <span>{copy.eyes.tintDensityLabel}</span>
                  <span className="font-mono-num tabular-nums">{state.sunglassesTintOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={35}
                  max={95}
                  step={5}
                  value={state.sunglassesTintOpacity}
                  onChange={(e) => onChange({ ...state, sunglassesTintOpacity: Number(e.target.value) })}
                  className="w-full studio-range"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <div className="flex justify-between text-[#5C504E]">
                    <span>{copy.jewelry.scaleLabel}</span>
                    <span className="font-mono-num tabular-nums">
                      {state.sunglassesTransform.scale.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.35}
                    step={0.05}
                    value={state.sunglassesTransform.scale}
                    onChange={(e) =>
                      onChange({
                        ...state,
                        sunglassesTransform: { ...state.sunglassesTransform, scale: Number(e.target.value) },
                      })
                    }
                    className="w-full studio-range"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-[#5C504E]">
                    <span>{copy.jewelry.rotateLabel}</span>
                    <span className="font-mono-num tabular-nums">{state.sunglassesTransform.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={-18}
                    max={18}
                    step={1}
                    value={state.sunglassesTransform.rotation}
                    onChange={(e) =>
                      onChange({
                        ...state,
                        sunglassesTransform: { ...state.sunglassesTransform, rotation: Number(e.target.value) },
                      })
                    }
                    className="w-full studio-range"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...state,
                    sunglassesTransform: { offsetX: 0, offsetY: 0, scale: 1, rotation: 0 },
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C3B4D] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{copy.jewelry.resetPlacement}</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
