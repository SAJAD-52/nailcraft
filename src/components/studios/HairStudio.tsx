import React, { useId, useState } from 'react';
import { BookmarkPlus, CalendarPlus, Camera, Crown, Download, ShieldCheck } from 'lucide-react';
import { applyWarmCoolHairShift, HAIR_SHADE_CATALOG } from '../../data/beautyCatalogs';
import { SKIN_TONES } from '../../data/catalog';
import { BeautyCopy } from '../../i18n/beautyTranslations';
import { exportBeautyTechCardPng } from '../../services/beautyVaultService';
import { track } from '../../services/track';
import { CroppedPhotoMap, CroppedZoneKey, HairColorMode, HairState, HairTexture } from '../../types/studio';

interface HairStudioProps {
  state: HairState;
  brandName: string;
  skinToneId: string;
  croppedPhotos: CroppedPhotoMap;
  isPro: boolean;
  copy: BeautyCopy;
  onChange: (next: HairState) => void;
  onOpenCroppedPhoto: (zone: CroppedZoneKey) => void;
  onRemoveCroppedPhoto: (zone: CroppedZoneKey) => void;
  onScheduleRootTouchUp: (shadeLabel: string) => void;
  onSaveLook: () => void;
  onRequirePro: () => void;
}

export const HairStudio: React.FC<HairStudioProps> = ({
  state,
  brandName,
  skinToneId,
  croppedPhotos,
  isPro,
  copy,
  onChange,
  onOpenCroppedPhoto,
  onRemoveCroppedPhoto,
  onScheduleRootTouchUp,
  onSaveLook,
  onRequirePro,
}) => {
  const uid = useId().replace(/:/g, '');
  const [usePhotoBg, setUsePhotoBg] = useState<'studio' | 'photo'>('studio');

  const skin = SKIN_TONES.find((s) => s.id === skinToneId) || SKIN_TONES[1];
  const hairPhoto = croppedPhotos.hair;
  const hasPhoto = usePhotoBg === 'photo' && Boolean(hairPhoto);

  const shiftedShadeHex = applyWarmCoolHairShift(state.shadeHex, state.warmCoolShift);
  const catalogEntry = HAIR_SHADE_CATALOG.find((s) => s.id === state.shadeId) || HAIR_SHADE_CATALOG[1];
  const shineOpacity = Math.max(0.05, Math.min(0.65, (state.shineIntensity / 100) * 0.58));

  const handleExportCard = () => {
    track('ExportClicked', { feature: isPro ? 'hair_card_hd' : 'hair_card_preview' });
    exportBeautyTechCardPng({
      brandName,
      cardTitle: copy.hair.stylistCardTitle,
      subtitle: `${copy.hair.shades[catalogEntry.id]} · ${copy.hair.modes[state.mode]}`,
      swatches: [
        { label: copy.hair.shades[catalogEntry.id], hex: shiftedShadeHex },
        { label: copy.hair.beforeTag, hex: state.naturalBaseHex },
      ],
      rows: [
        { label: copy.hair.shadeLabel, value: `${copy.hair.shades[catalogEntry.id]} (${shiftedShadeHex})` },
        { label: copy.hair.formulaLevel, value: `Level ${catalogEntry.level}` },
        { label: copy.hair.modeLabel, value: copy.hair.modes[state.mode] },
        { label: copy.hair.textureLabel, value: copy.hair.textures[state.texture] },
        {
          label: copy.hair.warmCoolLabel,
          value: `${state.warmCoolShift >= 0 ? '+' : ''}${state.warmCoolShift} (${state.warmCoolShift >= 0 ? copy.hair.warmTag : copy.hair.coolTag})`,
        },
        { label: copy.hair.shineLabel, value: `${state.shineIntensity}% Gloss Finish` },
      ],
      footerNote: `${brandName} · ${copy.privacyBadge}`,
      fileName: `hair-stylist-card-${state.shadeId}.png`,
      watermarked: !isPro,
    });
    if (!isPro) {
      onRequirePro();
    }
  };

  const renderHairSilhouetteSvg = (colorHex: string, isBefore: boolean) => {
    const base = isBefore ? state.naturalBaseHex : colorHex;
    const mid = isBefore ? state.naturalBaseHex : state.mode === 'root_touchup' ? state.naturalBaseHex : colorHex;
    const tip = isBefore ? state.naturalBaseHex : colorHex;

    // Texture wave path contour
    const contour =
      state.texture === 'straight'
        ? 'M 68 48 C 72 18 228 18 232 48 L 246 378 L 54 378 Z'
        : state.texture === 'curly'
          ? 'M 68 50 C 70 16 230 16 232 50 C 254 110 236 165 256 225 C 242 285 262 330 246 378 L 54 378 C 38 330 58 285 44 225 C 64 165 46 110 68 50 Z'
          : state.texture === 'coily'
            ? 'M 60 54 C 58 14 242 14 240 54 C 268 100 264 170 272 225 C 266 285 260 340 248 378 L 52 378 C 40 340 34 285 28 225 C 36 170 32 100 60 54 Z'
            : 'M 68 48 C 72 18 228 18 232 48 C 244 125 232 210 248 295 C 252 330 244 360 238 378 L 62 378 C 56 360 48 330 52 295 C 68 210 56 125 68 48 Z';

    const gradId = `${uid}-${isBefore ? 'before' : 'after'}`;

    return (
      <svg viewBox="0 0 300 400" className="w-full h-full">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            {state.mode === 'balayage' && !isBefore ? (
              <>
                <stop offset="0%" stopColor={state.naturalBaseHex} />
                <stop offset="38%" stopColor={state.naturalBaseHex} />
                <stop offset="68%" stopColor={tip} />
                <stop offset="100%" stopColor={tip} />
              </>
            ) : state.mode === 'highlights_ombre' && !isBefore ? (
              <>
                <stop offset="0%" stopColor={state.naturalBaseHex} />
                <stop offset="52%" stopColor={mid} />
                <stop offset="100%" stopColor={tip} />
              </>
            ) : state.mode === 'root_touchup' && !isBefore ? (
              <>
                <stop offset="0%" stopColor={colorHex} />
                <stop offset="28%" stopColor={colorHex} />
                <stop offset="45%" stopColor={state.naturalBaseHex} />
                <stop offset="100%" stopColor={state.naturalBaseHex} />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor={base} />
                <stop offset="55%" stopColor={mid} />
                <stop offset="100%" stopColor={tip} />
              </>
            )}
          </linearGradient>
          <linearGradient id={`${gradId}-gloss`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor={`rgba(255,255,255,${shineOpacity})`} />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        <rect width="300" height="400" fill="#F3ECE6" />
        {/* Soft Shoulders & Back Neck (No Face) */}
        <path
          d="M 118 290 L 118 335 C 90 345 45 362 12 385 L 12 400 L 288 400 L 288 385 C 255 362 210 345 182 335 L 182 290 Z"
          fill={skin.base}
        />
        <path d="M 0 374 Q 150 356 300 374 L 300 400 L 0 400 Z" fill="#FAF8F7" stroke="#E5DDDB" strokeWidth={1.2} />

        {/* Base Hair Shape */}
        <path d={contour} fill={`url(#${gradId})`} />

        {/* Balayage / Highlights Dimension Ribbons */}
        {!isBefore && (state.mode === 'balayage' || state.mode === 'highlights_ombre') && (
          <g opacity={0.62} fill="none" stroke={colorHex} strokeLinecap="round">
            <path d="M 96 140 Q 82 250 86 365" strokeWidth={state.mode === 'balayage' ? 12 : 7} />
            <path d="M 130 120 Q 124 245 128 368" strokeWidth={state.mode === 'balayage' ? 14 : 7} />
            <path d="M 168 122 Q 175 245 170 368" strokeWidth={state.mode === 'balayage' ? 14 : 7} />
            <path d="M 205 142 Q 218 250 214 365" strokeWidth={state.mode === 'balayage' ? 12 : 7} />
          </g>
        )}

        {/* Strand Shadow Depth */}
        <g stroke="#000000" strokeOpacity={0.14} strokeWidth={1.6} fill="none">
          <path d="M 90 60 Q 78 210 74 365" />
          <path d="M 122 50 Q 112 210 110 368" />
          <path d="M 150 45 Q 150 210 150 370" />
          <path d="M 178 50 Q 188 210 190 368" />
          <path d="M 210 60 Q 222 210 226 365" />
        </g>

        {/* Specular Silk Shine Band */}
        {!isBefore && (
          <path
            d="M 74 128 Q 150 105 226 128 L 232 162 Q 150 138 68 162 Z"
            fill={`url(#${gradId}-gloss)`}
          />
        )}
      </svg>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] gap-6 items-start">
      {/* Hair Interactive Split Stage */}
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
                if (hairPhoto && usePhotoBg === 'studio') {
                  setUsePhotoBg('photo');
                } else {
                  onOpenCroppedPhoto('hair');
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
            {hairPhoto && (
              <button
                type="button"
                onClick={() => {
                  onRemoveCroppedPhoto('hair');
                  setUsePhotoBg('studio');
                }}
                className="text-[11px] text-[#6B5E5B] hover:text-[#8C3B4D] px-1.5"
              >
                {copy.removePhotoBtn}
              </button>
            )}
          </div>
        </div>

        {/* Canvas with Live Before/After Split Comparison */}
        <div className="relative w-full max-w-[260px] sm:max-w-[340px] aspect-[3/4] rounded-2xl lg:rounded-3xl overflow-hidden bg-[#F3ECE6] border border-[#E5DDDB] shadow-[0_14px_32px_rgba(30,24,24,0.10)] select-none">
          {hasPhoto && hairPhoto ? (
            <>
              {/* Before (Original Photo) */}
              <img
                src={hairPhoto}
                alt={copy.hair.beforeTag}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* After (Color-Tinted Hair Photo Clipped to Split %) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - state.splitCompare}% 0 0)` }}
              >
                <img
                  src={hairPhoto}
                  alt={copy.hair.afterTag}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 mix-blend-color transition-colors duration-150"
                  style={{
                    background:
                      state.mode === 'balayage'
                        ? `linear-gradient(to bottom, transparent 35%, ${shiftedShadeHex} 78%)`
                        : state.mode === 'highlights_ombre'
                          ? `linear-gradient(to bottom, transparent 48%, ${shiftedShadeHex} 100%)`
                          : state.mode === 'root_touchup'
                            ? `linear-gradient(to bottom, ${shiftedShadeHex} 0%, ${shiftedShadeHex} 28%, transparent 52%)`
                            : shiftedShadeHex,
                    opacity: 0.78,
                  }}
                />
                <div
                  className="absolute inset-0 mix-blend-screen pointer-events-none"
                  style={{
                    background: `radial-gradient(ellipse at 50% 34%, rgba(255,255,255,${shineOpacity}), transparent 56%)`,
                  }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="absolute inset-0">{renderHairSilhouetteSvg(shiftedShadeHex, true)}</div>
              <div
                className="absolute inset-0"
                style={{ clipPath: `inset(0 ${100 - state.splitCompare}% 0 0)` }}
              >
                {renderHairSilhouetteSvg(shiftedShadeHex, false)}
              </div>
            </>
          )}

          {/* Split Divider Handle */}
          {state.splitCompare > 2 && state.splitCompare < 98 && (
            <div
              className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_8px_rgba(0,0,0,0.35)] pointer-events-none"
              style={{ left: `${state.splitCompare}%` }}
            />
          )}
          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-[11px] font-semibold text-white pointer-events-none">
            <span className="bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-md">{copy.hair.afterTag}</span>
            <span className="bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-md">{copy.hair.beforeTag}</span>
          </div>
        </div>

        {/* Bottom Studio Actions */}
        <div className="w-full pt-3 border-t border-[#E5DDDB] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: shiftedShadeHex }}
            />
            <span className="font-medium text-[#1E1818]">{copy.hair.shades[catalogEntry.id]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num text-[#6B5E5B]">Level {catalogEntry.level}</span>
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
          <h2 className="font-display text-2xl text-[#1E1818]">{copy.hair.title}</h2>
          <p className="text-xs text-[#6B5E5B] mt-1 leading-relaxed">{copy.hair.subtitle}</p>
        </div>

        {/* Hair Mode */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#1E1818]">{copy.hair.modeLabel}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['full', 'balayage', 'highlights_ombre', 'root_touchup'] as HairColorMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ ...state, mode: m })}
                className={`rounded-xl px-2.5 sm:px-3 py-2.5 text-xs font-medium border truncate min-h-[40px] ${
                  state.mode === m
                    ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                    : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                }`}
              >
                {copy.hair.modes[m]}
              </button>
            ))}
          </div>
        </div>

        {/* Salon Shade Swatches */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#1E1818]">{copy.hair.shadeLabel}</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {HAIR_SHADE_CATALOG.map((shade) => {
              const active = state.shadeId === shade.id;
              return (
                <button
                  key={shade.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...state,
                      shadeId: shade.id,
                      shadeHex: shade.hex,
                      shadeName: copy.hair.shades[shade.id],
                      warmCoolShift: shade.defaultShift,
                    })
                  }
                  className={`flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-start transition-colors ${
                    active ? 'border-[#8C3B4D] bg-[#8C3B4D]/8' : 'border-[#E5DDDB] bg-white hover:border-[#8C3B4D]/40'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: shade.hex }}
                    />
                    <span className="font-mono-num text-[10px] text-[#6B5E5B]">{shade.level}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#1E1818] truncate w-full">
                    {copy.hair.shades[shade.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Texture Selector */}
        {!hasPhoto && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#1E1818]">{copy.hair.textureLabel}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(['straight', 'wavy', 'curly', 'coily'] as HairTexture[]).map((tx) => (
                <button
                  key={tx}
                  type="button"
                  onClick={() => onChange({ ...state, texture: tx })}
                  className={`rounded-xl px-2 py-2 text-[11px] font-medium border truncate min-h-[38px] ${
                    state.texture === tx
                      ? 'bg-[#1E1818] text-white border-[#1E1818]'
                      : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                  }`}
                >
                  {copy.hair.textures[tx]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Warm / Cool, Shine & Split Sliders */}
        <div className="space-y-3.5 pt-2 border-t border-[#E5DDDB] text-xs">
          <label className="block space-y-1">
            <div className="flex justify-between text-[#1E1818] font-medium">
              <span>{copy.hair.warmCoolLabel}</span>
              <span className="font-mono-num tabular-nums text-[#8C3B4D]">
                {state.warmCoolShift >= 0 ? `+${state.warmCoolShift} ${copy.hair.warmTag}` : `${state.warmCoolShift} ${copy.hair.coolTag}`}
              </span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={2}
              value={state.warmCoolShift}
              onChange={(e) => onChange({ ...state, warmCoolShift: Number(e.target.value) })}
              className="w-full studio-range"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-[#1E1818] font-medium">
              <span>{copy.hair.shineLabel}</span>
              <span className="font-mono-num tabular-nums">{state.shineIntensity}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={state.shineIntensity}
              onChange={(e) => onChange({ ...state, shineIntensity: Number(e.target.value) })}
              className="w-full studio-range"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-[#1E1818] font-medium">
              <span>{copy.hair.splitCompareLabel}</span>
              <span className="font-mono-num tabular-nums">{state.splitCompare}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={state.splitCompare}
              onChange={(e) => onChange({ ...state, splitCompare: Number(e.target.value) })}
              className="w-full studio-range"
            />
          </label>
        </div>

        {/* Root Touch-Up Reminder Shortcut */}
        <div className="pt-2 border-t border-[#E5DDDB]">
          <button
            type="button"
            onClick={() => onScheduleRootTouchUp(`${copy.hair.shades[catalogEntry.id]} · ${copy.hair.modes.root_touchup}`)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] min-h-[42px]"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-[#8C3B4D]" />
            <span>{copy.hair.scheduleRootBtn}</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
