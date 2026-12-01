import React, { useId, useState } from 'react';
import { BookmarkPlus, Camera, Crown, Download, ShieldCheck, Sparkles } from 'lucide-react';
import { deriveMatchingLipShade, LIP_SHADE_CATALOG } from '../../data/beautyCatalogs';
import { SKIN_TONES } from '../../data/catalog';
import { BeautyCopy } from '../../i18n/beautyTranslations';
import { exportBeautyTechCardPng } from '../../services/beautyVaultService';
import { track } from '../../services/track';
import { CroppedPhotoMap, CroppedZoneKey, LipFinish, LipsState, LipTemplateShape } from '../../types/studio';

interface LipsStudioProps {
  state: LipsState;
  brandName: string;
  skinToneId: string;
  activeNailColor: string;
  activeNailLabel?: string;
  croppedPhotos: CroppedPhotoMap;
  isPro: boolean;
  copy: BeautyCopy;
  onChange: (next: LipsState) => void;
  onOpenCroppedPhoto: (zone: CroppedZoneKey) => void;
  onRemoveCroppedPhoto: (zone: CroppedZoneKey) => void;
  onSaveLook: () => void;
  onRequirePro: () => void;
}

export const LipsStudio: React.FC<LipsStudioProps> = ({
  state,
  brandName,
  skinToneId,
  activeNailColor,
  activeNailLabel,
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

  const skin = SKIN_TONES.find((s) => s.id === skinToneId) || SKIN_TONES[1];
  const lipsPhoto = croppedPhotos.lips;
  const hasPhoto = usePhotoBg === 'photo' && Boolean(lipsPhoto);

  const handleMatchNails = () => {
    const matched = deriveMatchingLipShade(activeNailColor);
    onChange({
      ...state,
      shadeId: 'nail_match',
      shadeName: activeNailLabel || activeNailColor,
      shadeHex: matched.shadeHex,
      linerHex: matched.linerHex,
      matchedWithNails: true,
    });
  };

  const handleExportCard = () => {
    track('ExportClicked', { feature: isPro ? 'lips_card_hd' : 'lips_card_preview' });
    exportBeautyTechCardPng({
      brandName,
      cardTitle: copy.lips.title,
      subtitle: `${state.shadeName} · ${copy.lips.finishes[state.finish]}`,
      swatches: [
        { label: state.shadeName, hex: state.shadeHex },
        { label: copy.lips.linerColorLabel, hex: state.linerHex },
        { label: 'Nails Match', hex: activeNailColor },
      ],
      rows: [
        { label: copy.lips.shadeLabel, value: `${state.shadeName} (${state.shadeHex})` },
        { label: copy.lips.finishLabel, value: copy.lips.finishes[state.finish] },
        { label: copy.lips.linerColorLabel, value: `${state.linerHex} · ${state.linerDepth}%` },
        { label: copy.lips.shapeLabel, value: copy.lips.shapes[state.lipShape] },
      ],
      footerNote: `${brandName} · ${copy.privacyBadge}`,
      fileName: `lips-card-${state.shadeId}.png`,
      watermarked: !isPro,
    });
    if (!isPro) {
      onRequirePro();
    }
  };

  // Lip SVG paths adapted by fullness template
  const upperPath =
    state.lipShape === 'full'
      ? 'M 64 202 C 92 172 126 164 150 178 C 174 164 208 172 236 202 C 204 209 175 212 150 207 C 125 212 96 209 64 202 Z'
      : state.lipShape === 'cupids_bow'
        ? 'M 66 202 C 96 184 124 162 136 172 L 150 183 L 164 172 C 176 162 204 184 234 202 C 202 208 174 211 150 206 C 126 211 98 208 66 202 Z'
        : 'M 66 202 C 95 180 124 172 150 182 C 176 172 205 180 234 202 C 204 208 174 211 150 206 C 126 211 96 208 66 202 Z';

  const lowerPath =
    state.lipShape === 'full'
      ? 'M 66 202 C 96 210 126 212 150 207 C 174 212 204 210 234 202 C 224 252 188 266 150 266 C 112 266 76 252 66 202 Z'
      : 'M 68 202 C 96 210 126 211 150 206 C 174 211 204 210 232 202 C 220 242 186 254 150 254 C 114 254 80 242 68 202 Z';

  const showLiner = state.finish === 'liner_combo' || state.linerDepth > 15;
  const linerStrokeWidth = state.finish === 'liner_combo' ? 4.2 : (state.linerDepth / 100) * 3.2;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] gap-6 items-start">
      {/* Lips Stage */}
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
                if (lipsPhoto && usePhotoBg === 'studio') {
                  setUsePhotoBg('photo');
                } else {
                  onOpenCroppedPhoto('lips');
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
            {lipsPhoto && (
              <button
                type="button"
                onClick={() => {
                  onRemoveCroppedPhoto('lips');
                  setUsePhotoBg('studio');
                }}
                className="text-[11px] text-[#6B5E5B] hover:text-[#8C3B4D] px-1.5"
              >
                {copy.removePhotoBtn}
              </button>
            )}
          </div>
        </div>

        <div className="relative w-full max-w-[260px] sm:max-w-[340px] aspect-[3/4] rounded-2xl lg:rounded-3xl overflow-hidden bg-[#F4ECE7] border border-[#E5DDDB] shadow-[0_14px_32px_rgba(30,24,24,0.10)] select-none">
          {hasPhoto && lipsPhoto ? (
            <img
              src={lipsPhoto}
              alt={copy.lips.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : null}

          <svg viewBox="0 0 300 400" className="relative z-10 w-full h-full">
            <defs>
              <radialGradient id={`${uid}-skin`} cx="50%" cy="46%" r="60%">
                <stop offset="0%" stopColor={skin.highlight} />
                <stop offset="65%" stopColor={skin.base} />
                <stop offset="100%" stopColor={skin.shadow} />
              </radialGradient>
              <linearGradient id={`${uid}-lip-grad`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={state.shadeHex} />
                <stop offset="55%" stopColor={state.shadeHex} />
                <stop offset="100%" stopColor={state.linerHex} />
              </linearGradient>
              <linearGradient id={`${uid}-gloss`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.68)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
            </defs>

            {!hasPhoto && (
              <g>
                <rect width="300" height="400" fill={`url(#${uid}-skin)`} />
                {/* Subtle Nose Tip / Philtrum / Chin Contours (Cropped Lip Zone Only) */}
                <path d="M 134 114 Q 150 124 166 114" fill="none" stroke={skin.shadow} strokeWidth={3} opacity={0.45} />
                <path d="M 142 132 L 146 174 M 158 132 L 154 174" fill="none" stroke={skin.highlight} strokeWidth={2.5} opacity={0.4} />
                <path d="M 122 292 Q 150 306 178 292" fill="none" stroke={skin.shadow} strokeWidth={4} opacity={0.28} />
              </g>
            )}

            <g style={hasPhoto ? { mixBlendMode: 'multiply', opacity: 0.78 } : undefined}>
              <path
                d={upperPath}
                fill={`url(#${uid}-lip-grad)`}
                stroke={showLiner ? state.linerHex : 'none'}
                strokeWidth={showLiner ? linerStrokeWidth : 0}
                strokeOpacity={state.linerDepth / 100}
              />
              <path
                d={lowerPath}
                fill={`url(#${uid}-lip-grad)`}
                stroke={showLiner ? state.linerHex : 'none'}
                strokeWidth={showLiner ? linerStrokeWidth : 0}
                strokeOpacity={state.linerDepth / 100}
              />
              {/* Lip Parting Line */}
              <path d="M 68 202 Q 150 212 232 202" fill="none" stroke="#2B1418" strokeWidth={2.2} opacity={0.55} />
            </g>

            {/* Finish Specular Highlight */}
            {state.finish !== 'matte' && (
              <g pointerEvents="none">
                <ellipse
                  cx={150}
                  cy={232}
                  rx={state.finish === 'gloss' ? 42 : 30}
                  ry={state.finish === 'gloss' ? 9.5 : 5.5}
                  fill={`url(#${uid}-gloss)`}
                  opacity={state.finish === 'gloss' ? 0.92 : 0.45}
                />
                {state.finish === 'gloss' && (
                  <ellipse cx={128} cy={187} rx={12} ry={3.2} fill="rgba(255,255,255,0.55)" />
                )}
              </g>
            )}
          </svg>
        </div>

        {/* Bottom Studio Actions */}
        <div className="w-full pt-3 border-t border-[#E5DDDB] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: state.shadeHex }} />
            <span className="font-medium text-[#1E1818]">{state.shadeName}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#5C504E]">{copy.lips.finishes[state.finish]}</span>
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
          <h2 className="font-display text-2xl text-[#1E1818]">{copy.lips.title}</h2>
          <p className="text-xs text-[#6B5E5B] mt-1 leading-relaxed">{copy.lips.subtitle}</p>
        </div>

        {/* 1-Click Match with Nail Shade */}
        <button
          type="button"
          onClick={handleMatchNails}
          className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[#8C3B4D]/35 bg-[#8C3B4D]/6 px-4 py-3 text-xs font-semibold text-[#8C3B4D] hover:bg-[#8C3B4D] hover:text-white transition-colors min-h-[46px]"
        >
          <span className="inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>{copy.lips.matchWithNailsBtn}</span>
          </span>
          <span
            className="w-5 h-5 rounded-full border border-white/60 shadow-xs shrink-0"
            style={{ backgroundColor: activeNailColor }}
          />
        </button>

        {/* Finishes */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#1E1818]">{copy.lips.finishLabel}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['matte', 'satin', 'gloss', 'liner_combo'] as LipFinish[]).map((fin) => (
              <button
                key={fin}
                type="button"
                onClick={() => onChange({ ...state, finish: fin })}
                className={`rounded-xl px-3 py-2.5 text-xs font-medium border whitespace-nowrap min-h-[40px] ${
                  state.finish === fin
                    ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                    : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                }`}
              >
                {copy.lips.finishes[fin]}
              </button>
            ))}
          </div>
        </div>

        {/* Curated Lip Shades + Custom Hex */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#1E1818]">{copy.lips.shadeLabel}</span>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5C504E] cursor-pointer">
              <span>{copy.lips.customHexLabel}</span>
              <input
                type="color"
                value={state.shadeHex}
                onChange={(e) =>
                  onChange({
                    ...state,
                    shadeId: 'custom',
                    shadeName: e.target.value.toUpperCase(),
                    shadeHex: e.target.value.toUpperCase(),
                    matchedWithNails: false,
                  })
                }
                className="w-6 h-6 rounded-lg border border-[#E5DDDB] cursor-pointer"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LIP_SHADE_CATALOG.map((sh) => (
              <button
                key={sh.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...state,
                    shadeId: sh.id,
                    shadeName: sh.label,
                    shadeHex: sh.hex,
                    linerHex: sh.liner,
                    matchedWithNails: false,
                  })
                }
                className={`flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-start transition-colors ${
                  state.shadeId === sh.id
                    ? 'border-[#8C3B4D] bg-[#8C3B4D]/8'
                    : 'border-[#E5DDDB] bg-white hover:border-[#8C3B4D]/40'
                }`}
              >
                <span className="w-5 h-5 rounded-full border border-black/15" style={{ backgroundColor: sh.hex }} />
                <span className="text-[11px] font-semibold text-[#1E1818] truncate w-full">{sh.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Lip Silhouette (when Studio Model active) */}
        {!hasPhoto && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#1E1818]">{copy.lips.shapeLabel}</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['classic', 'full', 'cupids_bow'] as LipTemplateShape[]).map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => onChange({ ...state, lipShape: sh })}
                  className={`rounded-xl px-1.5 sm:px-2 py-2 text-[11px] sm:text-xs font-medium border truncate min-w-0 min-h-[38px] ${
                    state.lipShape === sh
                      ? 'bg-[#1E1818] text-white border-[#1E1818]'
                      : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                  }`}
                >
                  {copy.lips.shapes[sh]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Lip Liner Controls */}
        <div className="space-y-2.5 pt-2 border-t border-[#E5DDDB] text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#1E1818]">{copy.lips.linerColorLabel}</span>
            <input
              type="color"
              value={state.linerHex}
              onChange={(e) => onChange({ ...state, linerHex: e.target.value.toUpperCase() })}
              className="w-6 h-6 rounded-lg border border-[#E5DDDB] cursor-pointer"
            />
          </div>
          <label className="block space-y-1">
            <div className="flex justify-between text-[#5C504E]">
              <span>{copy.lips.linerDepthLabel}</span>
              <span className="font-mono-num tabular-nums">{state.linerDepth}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={state.linerDepth}
              onChange={(e) => onChange({ ...state, linerDepth: Number(e.target.value) })}
              className="w-full studio-range"
            />
          </label>
        </div>
      </aside>
    </div>
  );
};
